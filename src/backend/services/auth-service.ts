import { apiClient } from '../api/client';
import { User, AuthFormData } from '@/types';
import { STORAGE_KEYS } from '@/lib/constants';

export const authService = {
  async login(data: AuthFormData): Promise<User> {
    const response = await apiClient.post<User>('/auth/login', data);
    // Store token if provided
    if (response.data) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, 'mock-jwt-token');
    }
    return response.data;
  },

  async register(data: AuthFormData): Promise<User> {
    const response = await apiClient.post<User>('/auth/register', data);
    // Store token if provided
    if (response.data) {
      localStorage.setItem(STORAGE_KEYS.TOKEN, 'mock-jwt-token');
    }
    return response.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await apiClient.get<User>('/auth/me');
      return response.data;
    } catch {
      return null;
    }
  }
};