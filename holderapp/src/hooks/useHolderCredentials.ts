/**
 * useHolderCredentials Hook
 * 
 * React hook for managing holder credentials in the mobile app.
 * Handles credential listing, filtering, and verification tracking.
 */

import { useState, useCallback, useEffect } from 'react';
import {
  holderCredentialApi,
  HolderCredential,
  HolderCredentialDetail,
  CredentialStats,
  VerificationActivity,
  VerificationSummary,
} from '@/src/services/credentials/holderCredentialApi';

export interface UseHolderCredentialsState {
  credentials: HolderCredential[];
  selectedCredential: HolderCredentialDetail | null;
  stats: CredentialStats | null;
  verificationSummary: VerificationSummary | null;
  verificationActivity: VerificationActivity | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    status?: string;
    templateId?: string;
    startDate?: string;
    endDate?: string;
  };
}

export interface UseHolderCredentialsActions {
  loadCredentials: (filters?: any) => Promise<void>;
  loadCredential: (credentialId: string) => Promise<void>;
  loadStats: () => Promise<void>;
  loadVerificationSummary: () => Promise<void>;
  loadVerificationActivity: (credentialId: string) => Promise<void>;
  filterCredentials: (filters: any) => Promise<void>;
  shareCredential: (credentialId: string) => Promise<{ verification_url: string; qr_code: string }>;
  copyVerificationLink: (credentialId: string) => Promise<string>;
  clearError: () => void;
  clearSelection: () => void;
}

export function useHolderCredentials(): [UseHolderCredentialsState, UseHolderCredentialsActions] {
  const [state, setState] = useState<UseHolderCredentialsState>({
    credentials: [],
    selectedCredential: null,
    stats: null,
    verificationSummary: null,
    verificationActivity: null,
    isLoading: false,
    error: null,
    filters: {},
  });

  const setError = useCallback((error: string | null) => {
    setState((prev) => ({ ...prev, error }));
  }, []);

  const setLoading = useCallback((isLoading: boolean) => {
    setState((prev) => ({ ...prev, isLoading }));
  }, []);

  const loadCredentials = useCallback(
    async (filters?: any) => {
      try {
        setLoading(true);
        setError(null);
        const data = await holderCredentialApi.listCredentials(
          filters?.status,
          filters?.templateId,
          filters?.startDate,
          filters?.endDate
        );
        setState((prev) => ({
          ...prev,
          credentials: data.results,
          filters: filters || {},
        }));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to load credentials';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const loadCredential = useCallback(
    async (credentialId: string) => {
      try {
        setLoading(true);
        setError(null);
        const credential = await holderCredentialApi.getCredential(credentialId);
        setState((prev) => ({
          ...prev,
          selectedCredential: credential,
        }));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to load credential';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const stats = await holderCredentialApi.getCredentialStats();
      setState((prev) => ({
        ...prev,
        stats,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load statistics';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadVerificationSummary = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const summary = await holderCredentialApi.getVerificationSummary();
      setState((prev) => ({
        ...prev,
        verificationSummary: summary,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load verification summary';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadVerificationActivity = useCallback(
    async (credentialId: string) => {
      try {
        setLoading(true);
        setError(null);
        const activity = await holderCredentialApi.getVerificationActivity(credentialId);
        setState((prev) => ({
          ...prev,
          verificationActivity: activity,
        }));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to load verification activity';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const filterCredentials = useCallback(
    async (filters: any) => {
      await loadCredentials(filters);
    },
    [loadCredentials]
  );

  const shareCredential = useCallback(
    async (credentialId: string) => {
      try {
        setLoading(true);
        setError(null);
        return await holderCredentialApi.shareCredential(credentialId);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to share credential';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const copyVerificationLink = useCallback(
    async (credentialId: string) => {
      try {
        setLoading(true);
        setError(null);
        return await holderCredentialApi.copyVerificationLink(credentialId);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to copy link';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearSelection = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedCredential: null,
    }));
  }, []);

  const actions: UseHolderCredentialsActions = {
    loadCredentials,
    loadCredential,
    loadStats,
    loadVerificationSummary,
    loadVerificationActivity,
    filterCredentials,
    shareCredential,
    copyVerificationLink,
    clearError,
    clearSelection,
  };

  return [state, actions];
}
