/**
 * Settings Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from './settings.api';
import type {
  HolderProfile,
  HolderSettings,
  NotificationPreferences,
  PrivacySettings,
} from './settings.types';

const SETTINGS_QUERY_KEY = ['holder', 'settings'];

export function useHolderProfile() {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEY, 'profile'],
    queryFn: () => settingsApi.getProfile(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (profile: Partial<HolderProfile>) =>
      settingsApi.updateProfile(profile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...SETTINGS_QUERY_KEY, 'profile'] });
    },
  });
}

export function useHolderSettings() {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEY, 'all'],
    queryFn: () => settingsApi.getSettings(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: Partial<HolderSettings>) =>
      settingsApi.updateSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...SETTINGS_QUERY_KEY, 'all'] });
    },
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (preferences: NotificationPreferences) =>
      settingsApi.updateNotificationPreferences(preferences),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
}

export function useUpdatePrivacySettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (settings: PrivacySettings) =>
      settingsApi.updatePrivacySettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
}

export function useEnableAutoShare() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => settingsApi.enableAutoShare(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
}

export function useDisableAutoShare() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => settingsApi.disableAutoShare(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
}

export function useDeleteAccount() {
  return useMutation({
    mutationFn: (password: string) => settingsApi.deleteAccount(password),
  });
}

export function useExportData() {
  return useMutation({
    mutationFn: () => settingsApi.exportData(),
  });
}
