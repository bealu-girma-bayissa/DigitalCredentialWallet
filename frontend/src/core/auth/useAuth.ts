import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from './authService';
import { authStore } from './authStore';
import { User, UserRole } from '@/core/types/global.types';
import { toast } from 'sonner';

/**
 * useAuth Hook - Manages authentication state
 */
export function useAuth() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize from storage on mount
  useEffect(() => {
    const session = authStore.getSession();
    if (session) {
      setToken(session.token);
      setUser(session.user);
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const result = await authService.login(email, password);
      const session = authStore.getSession();
      if (session) {
        setUser(session.user);
        setToken(session.token);
      }
      return result;
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Login failed');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = useCallback(async () => {
    await authService.logout();
    queryClient.clear();
    setUser(null);
    setToken(null);
  }, [queryClient]);

  const hasRole = useCallback(
    (role: UserRole | UserRole[]): boolean => {
      if (!user) return false;
      if (Array.isArray(role)) {
        return role.some((r) => user.role.toLowerCase() === r.toLowerCase());
      }
      return user.role.toLowerCase() === role.toLowerCase();
    },
    [user]
  );

  const checkPermission = useCallback(
    (permission: string): boolean => {
      if (!user) return false;
      if (user.role === 'admin') return true; // Admins have all permissions
      return false;
    },
    [user]
  );

  const changePassword = async (current: string, next: string) => {
    setIsLoading(true);
    try {
      await authService.changePassword(current, next);
      toast.success('Password updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to update password');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    user,
    token,
    isAuthenticated: !!token && !!user,
    isLoading,
    login,
    logout,
    hasRole,
    checkPermission,
    changePassword,
  };
}
