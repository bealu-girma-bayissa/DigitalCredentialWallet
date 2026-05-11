/**
 * Issuer Settings Hooks
 * 
 * State management for issuer settings, preferences, and security configurations.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { issuerSettingsApi } from './issuer-settings.api';
import type {
  IssuerSettings,
  IssuerBranding,
  IssuerContactInfo,
  NotificationPreferences,
  SecuritySettings,
  ApiCredentials,
  AuditLogResponse,
} from './issuer-settings.api';

const ISSUER_QUERY_KEY = ['issuer'];
const SETTINGS_QUERY_KEY = [...ISSUER_QUERY_KEY, 'settings'];

// Settings
export function useIssuerSettings() {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEY, 'all'],
    queryFn: () => issuerSettingsApi.getSettings(),
    staleTime: 10 * 60 * 1000,
  });
}

// Branding
export function useUpdateBranding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IssuerBranding) => issuerSettingsApi.updateBranding(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
}

// Contact Info
export function useUpdateContactInfo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: IssuerContactInfo) => issuerSettingsApi.updateContactInfo(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
}

// Notification Preferences
export function useNotificationPreferences() {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEY, 'notifications'],
    queryFn: () => issuerSettingsApi.getNotificationPreferences(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (preferences: Partial<NotificationPreferences>) =>
      issuerSettingsApi.updateNotificationPreferences(preferences),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...SETTINGS_QUERY_KEY, 'notifications'] });
    },
  });
}

// Security Settings
export function useSecuritySettings() {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEY, 'security'],
    queryFn: () => issuerSettingsApi.getSecuritySettings(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useUpdateSecuritySettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: Partial<SecuritySettings>) =>
      issuerSettingsApi.updateSecuritySettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...SETTINGS_QUERY_KEY, 'security'] });
    },
  });
}

// API Credentials
export function useApiCredentials() {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEY, 'api-credentials'],
    queryFn: () => issuerSettingsApi.getApiCredentials(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useRegenerateApiCredentials() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => issuerSettingsApi.regenerateApiCredentials(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...SETTINGS_QUERY_KEY, 'api-credentials'] });
    },
  });
}

// Audit Log
export function useAuditLog(limit: number = 50, offset: number = 0) {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEY, 'audit-log', limit, offset],
    queryFn: () => issuerSettingsApi.getAuditLog(limit, offset),
    staleTime: 5 * 60 * 1000,
  });
}
