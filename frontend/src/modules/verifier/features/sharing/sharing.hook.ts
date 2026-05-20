/**
 * Custom hooks for verifier credential sharing
 */

import { useState, useCallback } from 'react';
import { verifierSharingApi, SharedCredentialData, VerificationResult } from './sharing.api';

export interface UseSharingState {
  loading: boolean;
  error: string | null;
  credential: SharedCredentialData | null;
  verification: VerificationResult | null;
}

export const useVerifierSharing = () => {
  const [state, setState] = useState<UseSharingState>({
    loading: false,
    error: null,
    credential: null,
    verification: null,
  });

  const getSharedCredential = useCallback(async (shareToken: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await verifierSharingApi.getSharedCredential(shareToken);
      setState(prev => ({ ...prev, credential: data, loading: false }));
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
      const data = await verifierSharingApi.verifySharedCredential(shareToken);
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
      const data = await verifierSharingApi.scanCredentialQR({ qr_data: qrData });
      setState(prev => ({
        ...prev,
        credential: data,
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
    getSharedCredential,
    verifySharedCredential,
    scanCredentialQR,
  };
};
