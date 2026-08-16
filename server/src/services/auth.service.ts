import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env';
import { UserModel } from '../models/user.model';
import { AuthResponse, LoginRequest, SignupRequest, User } from '@clickapi/types';
import { EmailService } from './email.service';

export class AuthService {
  /**
   * Generates tokens for a given user ID
   */
  private static generateTokens(userId: string) {
    const accessToken = jwt.sign({ userId }, env.JWT_SECRET as string, {
      expiresIn: env.JWT_EXPIRES_IN as any,
    } as jwt.SignOptions);
    // In a real app we'd have a separate refresh token secret
    const refreshToken = jwt.sign({ userId }, env.JWT_SECRET as string, {
      expiresIn: '7d',
    } as jwt.SignOptions);

    // Approximate expiration time in seconds for the access token (e.g., 1h = 3600)
    // env.JWT_EXPIRES_IN is something like '1h' or '7d'
    // To keep it simple, we just parse common values
    const expiresMs = 3600 * 1000; 

    return {
      accessToken,
      refreshToken,
      expiresAt: Date.now() + expiresMs,
    };
  }

  /**
   * Registers a new user
   */
  static async register(data: SignupRequest): Promise<AuthResponse> {
    const existingUser = await UserModel.findByEmailWithPassword(data.email);
    if (existingUser) {
      const error = new Error('Email already exists');
      (error as any).code = 'EMAIL_EXISTS';
      throw error;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const user = await UserModel.create({
      fullName: data.fullName,
      email: data.email,
      passwordHash,
    });

    const verificationToken = crypto.randomBytes(32).toString('hex');
    await UserModel.updateVerificationToken(user.id, verificationToken);
    
    // Simulate sending email
    await EmailService.sendVerificationEmail(user.email, verificationToken);

    const tokens = this.generateTokens(user.id);

    return { user, tokens };
  }

  /**
   * Authenticates a user
   */
  static async login(data: LoginRequest): Promise<AuthResponse> {
    const userWithHash = await UserModel.findByEmailWithPassword(data.email);
    if (!userWithHash) {
      const error = new Error('Invalid email or password');
      (error as any).code = 'INVALID_CREDENTIALS';
      throw error;
    }

    const isValid = await bcrypt.compare(data.password, userWithHash.passwordHash);
    if (!isValid) {
      const error = new Error('Invalid email or password');
      (error as any).code = 'INVALID_CREDENTIALS';
      throw error;
    }

    const { passwordHash, ...user } = userWithHash;
    const tokens = this.generateTokens(user.id);

    return { user, tokens };
  }

  static async verifyEmail(token: string): Promise<void> {
    const user = await UserModel.findByVerificationToken(token);
    if (!user) {
      const error = new Error('Invalid or expired verification token');
      (error as any).code = 'INVALID_TOKEN';
      throw error;
    }
    await UserModel.markEmailVerified(user.id);
  }

  static async forgotPassword(email: string): Promise<void> {
    const user = await UserModel.findByEmailWithPassword(email);
    if (!user) {
      // Do not reveal if the email exists or not
      return;
    }
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour
    
    await UserModel.updateResetToken(user.id, resetToken, expiresAt);
    await EmailService.sendPasswordResetEmail(user.email, resetToken);
  }

  static async resetPassword(token: string, newPassword: string): Promise<void> {
    const user = await UserModel.findByResetToken(token);
    if (!user) {
      const error = new Error('Invalid or expired reset token');
      (error as any).code = 'INVALID_TOKEN';
      throw error;
    }
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);
    await UserModel.updatePassword(user.id, passwordHash);
  }

  static async updateProfile(userId: string, fullName: string): Promise<User> {
    const user = await UserModel.updateProfile(userId, fullName);
    if (!user) throw new Error('User not found');
    return user;
  }

  static async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    const user = await UserModel.findById(userId);
    if (!user) throw new Error('User not found');
    
    const userWithHash = await UserModel.findByEmailWithPassword(user.email);
    if (!userWithHash) throw new Error('User not found');
    
    const isValid = await bcrypt.compare(oldPassword, userWithHash.passwordHash);
    if (!isValid) {
      const error = new Error('Incorrect current password');
      (error as any).code = 'INVALID_CREDENTIALS';
      throw error;
    }
    
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);
    await UserModel.updatePassword(userId, passwordHash);
  }
}
