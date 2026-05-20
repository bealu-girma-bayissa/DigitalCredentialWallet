/**
 * Custom hooks for credential sharing
 */

import { useState, useCallback } from 'react';
import { sharingApi, ShareCredentialRequest, ShareCredentialResponse, SharedCredentialData, VerificationResult, ShareStats } from './sharing.api';

export interface UseSharingState {
  loading: boolean;
  error: string | null;
  shareData: ShareCredentialResponse | null;
  sharedCredential: SharedCredentialData | null;
  verification: VerificationResult | null;
  stats: ShareStats | null;
}

export const useSharing = () => {
  const [state, setState] = useState<UseSharingState>({
    loading: false,
    error: null,
    shareData: null,
    sharedCredential: null,
    verification: null,
    stats: null,
  });

  const enableSharing = useCallback(async (request: ShareCredentialRequest) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await sharingApi.enableSharing(request);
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
      await sharingApi.disableSharing(credentialId);
      setState(prev => ({ ...prev, shareData: null, loading: false }));
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to disable sharing';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      throw error;
    }
  }, []);

  const getShareLink = useCallback(async (credentialId: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await sharingApi.getShareLink(credentialId);
      setState(prev => ({ ...prev, shareData: data, loading: false }));
      return data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to get share link';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      throw error;
    }
  }, []);

  const getShareStats = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await sharingApi.getShareStats();
      setState(prev => ({ ...prev, stats: data, loading: false }));
      return data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to get share stats';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      throw error;
    }
  }, []);

  const getSharedCredential = useCallback(async (shareToken: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await sharingApi.getSharedCredential(shareToken);
      setState(prev => ({ ...prev, sharedCredential: data, loading: false }));
      return data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Credential not found';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      throw error;
    }
  }, []);

  const verifySharedCredential = useCallback(async (shareToken: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await sharingApi.verifySharedCredential(shareToken);
      setState(prev => ({ ...prev, verification: data, loading: false }));
      return data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Verification failed';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      throw error;
    }
  }, []);

  const scanCredentialQR = useCallback(async (qrData: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await sharingApi.scanCredentialQR({ qr_data: qrData });
      setState(prev => ({
        ...prev,
        sharedCredential: data,
        verification: data.verification,
        loading: false,
      }));
      return data;
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to scan QR code';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      throw error;
    }
  }, []);

  return {
    ...state,
    enableSharing,
    disableSharing,
    getShareLink,
    getShareStats,
    getSharedCredential,
    verifySharedCredential,
    scanCredentialQR,
  };
};
