/**
 * Custom hooks for issuer credential sharing
 */

import { useState, useCallback } from 'react';
import { issuerSharingApi, SharedCredentialStats } from './sharing.api';

export interface UseSharingState {
  loading: boolean;
  error: string | null;
  stats: SharedCredentialStats | null;
  shareData: any | null;
}

export const useIssuerSharing = () => {
  const [state, setState] = useState<UseSharingState>({
    loading: false,
    error: null,
    stats: null,
    shareData: null,
  });

  const getShareStats = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await issuerSharingApi.getShareStats();
      setState(prev => ({ ...prev, stats: data, loading: false }));
      return data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to get share stats';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      throw error;
    }
  }, []);

  const getShareLink = useCallback(async (credentialId: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await issuerSharingApi.getShareLink(credentialId);
      setState(prev => ({ ...prev, shareData: data, loading: false }));
      return data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to get share link';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      throw error;
    }
  }, []);

  const enableSharing = useCallback(async (credentialId: string, metadata?: any) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await issuerSharingApi.enableSharing(credentialId, metadata);
      setState(prev => ({ ...prev, shareData: data, loading: false }));
      return data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to enable sharing';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      throw error;
    }
  }, []);

  const disableSharing = useCallback(async (credentialId: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      await issuerSharingApi.disableSharing(credentialId);
      setState(prev => ({ ...prev, shareData: null, loading: false }));
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to disable sharing';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      throw error;
    }
  }, []);

  return {
    ...state,
    getShareStats,
    getShareLink,
    enableSharing,
    disableSharing,
  };
};
