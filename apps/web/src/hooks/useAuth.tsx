'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, AuthTokens, LoginRequest, SignupRequest } from '@clickapi/types';
import { apiClient } from '../services/api';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: SignupRequest) => Promise<void>;
  updateProfile: (data: { fullName: string }) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  refreshUser: () => Promise<void>; // alias for fetchUser
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const fetchUser = useCallback(async () => {
    try {
      const token = localStorage.getItem('clickapi_access_token');
      if (!token) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      const response = await apiClient.get('/auth/me');
      setUser(response.data.data.user);
    } catch (error: any) {
      // If server returns 401 (user not found / token invalid), clear everything
      localStorage.removeItem('clickapi_access_token');
      localStorage.removeItem('clickapi_refresh_token');
      sessionStorage.clear();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = async (data: LoginRequest) => {
    const response = await apiClient.post('/auth/login', data);
    const { user, tokens } = response.data.data;
    localStorage.setItem('clickapi_access_token', tokens.accessToken);
    setUser(user);
  };

  const register = async (data: SignupRequest) => {
    const response = await apiClient.post('/auth/register', data);
    const { user, tokens } = response.data.data;
    localStorage.setItem('clickapi_access_token', tokens.accessToken);
    setUser(user);
  };

  const updateProfile = async (data: { fullName: string }) => {
    const response = await apiClient.put('/auth/profile', data);
    setUser(response.data.data.user);
  };

  const logout = () => {
    // Clear all stored auth data
    localStorage.removeItem('clickapi_access_token');
    localStorage.removeItem('clickapi_refresh_token');
    sessionStorage.clear();
    setUser(null);
    // Redirect to homepage so navbar correctly shows Login/Signup
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, updateProfile, logout, fetchUser, refreshUser: fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
