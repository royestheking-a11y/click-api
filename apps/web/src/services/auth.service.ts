/**
 * Client-side Auth Service Stub
 * 
 * Future implementation will call the backend auth endpoints.
 */

import apiClient from './api';
import type { LoginRequest, SignupRequest, AuthResponse } from '@clickapi/types';

export const authService = {
  // TODO: async login(data: LoginRequest): Promise<AuthResponse>
  login: async (_data: LoginRequest): Promise<AuthResponse> => {
    throw new Error('authService.login: not implemented');
  },

  // TODO: async signup(data: SignupRequest): Promise<AuthResponse>
  signup: async (_data: SignupRequest): Promise<AuthResponse> => {
    throw new Error('authService.signup: not implemented');
  },

  // TODO: async logout(): Promise<void>
  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },

  // TODO: async getMe(): Promise<User>
  getMe: async () => {
    const res = await apiClient.get('/auth/me');
    return res.data;
  },
};
