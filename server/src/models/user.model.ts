import { db } from '../config/database';
import { User, UserRole, PlanTier } from '@clickapi/types';
import { v4 as uuidv4 } from 'uuid';

// In-memory fallback if postgres isn't running locally
const inMemoryUsers: any[] = [];
let dbConnected = false;

// We check if DB is working
db.query('SELECT 1').then(() => { dbConnected = true; }).catch(() => { dbConnected = false; });

export interface CreateUserParams {
  fullName: string;
  email: string;
  passwordHash: string;
}

// Map DB row to User type
function mapRowToUser(row: any): User {
  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    role: row.role as UserRole,
    subscriptionPlan: row.subscriptionPlan as PlanTier,
    emailVerified: !!row.emailVerified,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : row.createdAt,
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : row.updatedAt,
  };
}

export const UserModel = {
  async create(data: CreateUserParams): Promise<User> {
    if (!dbConnected) {
      console.log('[Mock DB] Creating user...');
      const newUser = {
        id: uuidv4(),
        fullName: data.fullName,
        email: data.email,
        passwordHash: data.passwordHash,
        role: 'user',
        subscriptionPlan: 'free',
        emailVerified: false,
        verificationToken: null,
        resetToken: null,
        resetTokenExpiresAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      inMemoryUsers.push(newUser);
      return mapRowToUser(newUser);
    }

    const query = `
      INSERT INTO users ("fullName", email, "passwordHash", role, "subscriptionPlan", "emailVerified")
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, "fullName", email, role, "subscriptionPlan", "emailVerified", "createdAt", "updatedAt"
    `;
    const values = [data.fullName, data.email, data.passwordHash, 'user', 'free', false];
    const result = await db.query(query, values);
    return mapRowToUser(result.rows[0]);
  },

  async findByEmailWithPassword(email: string): Promise<(User & { passwordHash: string }) | null> {
    if (!dbConnected) {
      const user = inMemoryUsers.find((u) => u.email === email);
      return user ? { ...mapRowToUser(user), passwordHash: user.passwordHash } : null;
    }

    const query = `
      SELECT id, "fullName", email, "passwordHash", role, "subscriptionPlan", "createdAt", "updatedAt"
      FROM users
      WHERE email = $1
    `;
    const result = await db.query(query, [email]);
    if (result.rows.length === 0) return null;
    const row = result.rows[0];
    return {
      ...mapRowToUser(row),
      passwordHash: row.passwordHash,
    };
  },

  async findById(id: string): Promise<User | null> {
    if (!dbConnected) {
      const user = inMemoryUsers.find((u) => u.id === id);
      return user ? mapRowToUser(user) : null;
    }

    const query = `
      SELECT id, "fullName", email, role, "subscriptionPlan", "emailVerified", "createdAt", "updatedAt"
      FROM users
      WHERE id = $1
    `;
    const result = await db.query(query, [id]);
    if (result.rows.length === 0) return null;
    return mapRowToUser(result.rows[0]);
  },

  async updateVerificationToken(userId: string, token: string | null): Promise<void> {
    if (!dbConnected) {
      const user = inMemoryUsers.find((u) => u.id === userId);
      if (user) user.verificationToken = token;
      return;
    }
    await db.query(`UPDATE users SET "verificationToken" = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE id = $2`, [token, userId]);
  },

  async findByVerificationToken(token: string): Promise<User | null> {
    if (!dbConnected) {
      const user = inMemoryUsers.find((u) => u.verificationToken === token);
      return user ? mapRowToUser(user) : null;
    }
    const result = await db.query(`SELECT * FROM users WHERE "verificationToken" = $1`, [token]);
    return result.rows.length > 0 ? mapRowToUser(result.rows[0]) : null;
  },

  async markEmailVerified(userId: string): Promise<void> {
    if (!dbConnected) {
      const user = inMemoryUsers.find((u) => u.id === userId);
      if (user) {
        user.emailVerified = true;
        user.verificationToken = null;
      }
      return;
    }
    await db.query(`UPDATE users SET "emailVerified" = true, "verificationToken" = null, "updatedAt" = CURRENT_TIMESTAMP WHERE id = $1`, [userId]);
  },

  async updateResetToken(userId: string, token: string | null, expiresAt: Date | null): Promise<void> {
    if (!dbConnected) {
      const user = inMemoryUsers.find((u) => u.id === userId);
      if (user) {
        user.resetToken = token;
        user.resetTokenExpiresAt = expiresAt ? expiresAt.toISOString() : null;
      }
      return;
    }
    await db.query(`UPDATE users SET "resetToken" = $1, "resetTokenExpiresAt" = $2, "updatedAt" = CURRENT_TIMESTAMP WHERE id = $3`, [token, expiresAt, userId]);
  },

  async findByResetToken(token: string): Promise<User | null> {
    if (!dbConnected) {
      const user = inMemoryUsers.find((u) => u.resetToken === token && new Date(u.resetTokenExpiresAt) > new Date());
      return user ? mapRowToUser(user) : null;
    }
    const result = await db.query(`SELECT * FROM users WHERE "resetToken" = $1 AND "resetTokenExpiresAt" > CURRENT_TIMESTAMP`, [token]);
    return result.rows.length > 0 ? mapRowToUser(result.rows[0]) : null;
  },

  async updatePassword(userId: string, passwordHash: string): Promise<void> {
    if (!dbConnected) {
      const user = inMemoryUsers.find((u) => u.id === userId);
      if (user) {
        user.passwordHash = passwordHash;
        user.resetToken = null;
        user.resetTokenExpiresAt = null;
      }
      return;
    }
    await db.query(`UPDATE users SET "passwordHash" = $1, "resetToken" = null, "resetTokenExpiresAt" = null, "updatedAt" = CURRENT_TIMESTAMP WHERE id = $2`, [passwordHash, userId]);
  },

  async updateProfile(userId: string, fullName: string): Promise<User | null> {
    if (!dbConnected) {
      const user = inMemoryUsers.find((u) => u.id === userId);
      if (user) {
        user.fullName = fullName;
        return mapRowToUser(user);
      }
      return null;
    }
    const result = await db.query(`UPDATE users SET "fullName" = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`, [fullName, userId]);
    return result.rows.length > 0 ? mapRowToUser(result.rows[0]) : null;
  },

  async updateSubscriptionPlan(userId: string, plan: PlanTier): Promise<User | null> {
    if (!dbConnected) {
      const user = inMemoryUsers.find((u) => u.id === userId);
      if (user) {
        user.subscriptionPlan = plan;
        user.updatedAt = new Date().toISOString();
        return mapRowToUser(user);
      }
      return null;
    }
    const result = await db.query(`UPDATE users SET "subscriptionPlan" = $1, "updatedAt" = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`, [plan, userId]);
    return result.rows.length > 0 ? mapRowToUser(result.rows[0]) : null;
  }
};
