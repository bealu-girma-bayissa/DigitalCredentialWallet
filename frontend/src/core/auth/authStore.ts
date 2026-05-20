import { User } from '@/core/types/global.types';

/**
 * Auth Storage - Handles localStorage operations for authentication
 */

export const authStore = {
  // Token operations
  getToken: (): string | null => {
    return localStorage.getItem('authToken') || localStorage.getItem('auth_token');
  },

  setToken: (token: string): void => {
    localStorage.setItem('authToken', token);
  },

  getRefreshToken: (): string | null => {
    return localStorage.getItem('refreshToken');
  },

  setRefreshToken: (token: string): void => {
    localStorage.setItem('refreshToken', token);
  },

  // User operations
  getUser: (): User | null => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Failed to parse stored user:', error);
      return null;
    }
  },

  setUser: (user: User): void => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('userEmail', user.email);
    localStorage.setItem('userName', user.name || user.email);
    localStorage.setItem('userRole', user.role);
  },

  // Session operations
  getSession: () => {
    const token = authStore.getToken();
    const user = authStore.getUser();
    
    if (!token || !user) return null;
    
    return { token, user };
  },

  clearSession: (): void => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userRoles');
  },

  // Role check
  getUserRole: (): string | null => {
    return localStorage.getItem('userRole');
  },
};
