/**
 * Holder Credentials Hook
 * 
 * Custom hook for managing holder credentials state and operations.
 */

import { useState, useCallback, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { holderCredentialsApi, HolderCredentialStats, CredentialVerificationActivity, VerificationSummary } from './credentials.api';

export interface UseHolderCredentialsState {
  credentials: any[];
  stats: HolderCredentialStats | null;
  verificationSummary: VerificationSummary | null;
  selectedCredential: any | null;
  verificationActivity: CredentialVerificationActivity | null;
  loading: boolean;
  error: string | null;
}

export function useHolderCredentials() {
  const [state, setState] = useState<UseHolderCredentialsState>({
    credentials: [],
    stats: null,
    verificationSummary: null,
    selectedCredential: null,
    verificationActivity: null,
    loading: false,
    error: null,
  });

  // Load credentials
  const loadCredentials = useCallback(async (filters?: any) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const response = await holderCredentialsApi.listCredentials(filters);
      setState(prev => ({
        ...prev,
        credentials: response.results,
        loading: false,
      }));
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to load credentials',
        loading: false,
      }));
    }
  }, []);

  // Load statistics
  const loadStats = useCallback(async () => {
    try {
      const stats = await holderCredentialsApi.getCredentialStats();
      setState(prev => ({ ...prev, stats }));
    } catch (error: any) {
      console.error('Failed to load stats:', error);
    }
  }, []);

  // Load verification summary
  const loadVerificationSummary = useCallback(async () => {
    try {
      const summary = await holderCredentialsApi.getVerificationSummary();
      setState(prev => ({ ...prev, verificationSummary: summary }));
    } catch (error: any) {
      console.error('Failed to load verification summary:', error);
    }
  }, []);

  // Get credential detail
  const getCredentialDetail = useCallback(async (credentialId: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const credential = await holderCredentialsApi.getCredentialDetail(credentialId);
      setState(prev => ({
        ...prev,
        selectedCredential: credential,
        loading: false,
      }));
      return credential;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to load credential detail',
        loading: false,
      }));
      return null;
    }
  }, []);

  // Get verification activity
  const getVerificationActivity = useCallback(async (credentialId: string) => {
    try {
      const activity = await holderCredentialsApi.getCredentialVerificationActivity(credentialId);
      setState(prev => ({ ...prev, verificationActivity: activity }));
      return activity;
    } catch (error: any) {
      console.error('Failed to load verification activity:', error);
      return null;
    }
  }, []);

  // Download credential
  const downloadCredential = useCallback(async (credentialId: string) => {
    try {
      const download = await holderCredentialsApi.downloadCredential(credentialId);
      return download;
    } catch (error: any) {
      console.error('Failed to download credential:', error);
      return null;
    }
  }, []);

  // Filter credentials
  const filterCredentials = useCallback(async (status?: string) => {
    await loadCredentials({ status });
  }, [loadCredentials]);

  // Clear selection
  const clearSelection = useCallback(() => {
    setState(prev => ({
      ...prev,
      selectedCredential: null,
      verificationActivity: null,
    }));
  }, []);

  return {
    ...state,
    loadCredentials,
    loadStats,
    loadVerificationSummary,
    getCredentialDetail,
    getVerificationActivity,
    downloadCredential,
    filterCredentials,
    clearSelection,
  };
}

export const useCredentials = (filters?: {
  status?: 'active' | 'revoked' | 'expired';
  template_id?: string;
  start_date?: string;
  end_date?: string;
}) =>
  useQuery({
    queryKey: ['holder', 'credentials', filters],
    queryFn: async () => {
      const result = await holderCredentialsApi.listCredentials(filters);
      return result?.results || [];
    },
  });

export const useListHolderCredentials = useCredentials;

export const useCredentialById = (credentialId: string) =>
  useQuery({
    queryKey: ['holder', 'credentials', 'detail', credentialId],
    queryFn: () => holderCredentialsApi.getCredentialDetail(credentialId),
    enabled: !!credentialId,
  });

export const useCredentialDetail = useCredentialById;
export const useHolderCredential = useCredentialById;

export const useActiveCredentials = () => useCredentials({ status: 'active' });
export const useExpiredCredentials = () => useCredentials({ status: 'expired' });

export const useCredentialStats = () =>
  useQuery({
    queryKey: ['holder', 'credentials', 'stats'],
    queryFn: () => holderCredentialsApi.getCredentialStats(),
  });

export const useDeleteCredential = () =>
  useMutation({
    mutationFn: async (_credentialId: string) => undefined,
  });

export const useArchiveCredential = () =>
  useMutation({
    mutationFn: async (_credentialId: string) => undefined,
  });

export const useRestoreCredential = () =>
  useMutation({
    mutationFn: async (_credentialId: string) => undefined,
  });
