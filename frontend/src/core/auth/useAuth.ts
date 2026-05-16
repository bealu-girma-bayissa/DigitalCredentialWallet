import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from './authService';
import { authStore } from './authStore';
import { User, UserRole } from '@/core/types/global.types';
import { toast } from 'sonner';

/**
 * useAuth Hook - Manages authentication state
 * Listens for session expiry events from baseClient to auto-logout
 */
export function useAuth() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(() => authStore.getUser());
  const [token, setToken] = useState<string | null>(() => authStore.getToken());
  const [isLoading, setIsLoading] = useState(true);

  // Listen for session expiry events from axios interceptor
  useEffect(() => {
    const handleLogout = () => {
      authStore.clearSession();
      queryClient.clear();
      setUser(null);
      setToken(null);
    };

    window.addEventListener('auth:logout', handleLogout);

    // Initialize from storage on mount
    const session = authStore.getSession();
    if (session) {
      setToken(session.token);
      setUser(session.user);
    }
    setIsLoading(false);

    return () => {
      window.removeEventListener('auth:logout', handleLogout);
    };
  }, [queryClient]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const result = await authService.login(email, password);
      // Clear query cache before setting new user to ensure fresh data fetch
      queryClient.clear();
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
    // Clear local state immediately for responsive UI
    authStore.clearSession();
    queryClient.clear();
    setUser(null);
    setToken(null);
    
    try {
      await authService.logout();
    } catch {
      // Ignore remote logout failure
    }
    
    // Force a hard refresh to the home page to ensure all state is reset
    window.location.href = '/';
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
      if (user.role === 'admin') return true;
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