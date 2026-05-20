/**
 * Admin Settings React Query Hooks
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminSettingsApi, AdminProfile, NotificationPreferences, SecuritySettings, ActiveSession } from './settings.api';
import { toast } from 'sonner';

const SETTINGS_QUERY_KEYS = {
  profile: ['admin', 'settings', 'profile'],
  notifications: ['admin', 'settings', 'notifications'],
  security: ['admin', 'settings', 'security'],
  sessions: ['admin', 'settings', 'sessions'],
};

export function useAdminProfile() {
  return useQuery({
    queryKey: SETTINGS_QUERY_KEYS.profile,
    queryFn: () => adminSettingsApi.getProfile(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updates: Partial<AdminProfile>) => adminSettingsApi.updateProfile(updates),
    onSuccess: (data) => {
      queryClient.setQueryData(SETTINGS_QUERY_KEYS.profile, data);
      toast.success('Profile updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      adminSettingsApi.changePassword(data),
    onSuccess: () => {
      toast.success('Password changed successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to change password');
    },
  });
}

export function useEnableTwoFactor() {
  return useMutation({
    mutationFn: () => adminSettingsApi.enableTwoFactor(),
    onSuccess: () => {
      toast.success('Two-factor authentication setup initiated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to enable 2FA');
    },
  });
}

export function useVerifyTwoFactor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) => adminSettingsApi.verifyTwoFactor(code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEYS.security });
      toast.success('Two-factor authentication enabled successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to verify 2FA code');
    },
  });
}

export function useDisableTwoFactor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => adminSettingsApi.disableTwoFactor(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEYS.security });
      toast.success('Two-factor authentication disabled');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to disable 2FA');
    },
  });
}

export function useNotificationPreferences() {
  return useQuery({
    queryKey: SETTINGS_QUERY_KEYS.notifications,
    queryFn: () => adminSettingsApi.getNotificationPreferences(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (preferences: NotificationPreferences) =>
      adminSettingsApi.updateNotificationPreferences(preferences),
    onSuccess: (data) => {
      queryClient.setQueryData(SETTINGS_QUERY_KEYS.notifications, data);
      toast.success('Notification preferences updated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update preferences');
    },
  });
}

export function useSecuritySettings() {
  return useQuery({
    queryKey: SETTINGS_QUERY_KEYS.security,
    queryFn: () => adminSettingsApi.getSecuritySettings(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateSessionTimeout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (minutes: number) => adminSettingsApi.updateSessionTimeout(minutes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEYS.security });
      toast.success('Session timeout updated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update session timeout');
    },
  });
}

export function useActiveSessions() {
  return useQuery({
    queryKey: SETTINGS_QUERY_KEYS.sessions,
    queryFn: () => adminSettingsApi.getActiveSessions(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useTerminateSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => adminSettingsApi.terminateSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEYS.sessions });
      toast.success('Session terminated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to terminate session');
    },
  });
}

export function useAddIpToWhitelist() {
  return useMutation({
    mutationFn: (ipAddress: string) => adminSettingsApi.addIpToWhitelist(ipAddress),
    onSuccess: () => {
      toast.success('IP address added to whitelist');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to add IP to whitelist');
    },
  });
}

export function useRemoveIpFromWhitelist() {
  return useMutation({
    mutationFn: (ipAddress: string) => adminSettingsApi.removeIpFromWhitelist(ipAddress),
    onSuccess: () => {
      toast.success('IP address removed from whitelist');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to remove IP from whitelist');
    },
  });
}
