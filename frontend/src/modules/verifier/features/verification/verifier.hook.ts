/**
 * Verifier Hook
 * 
 * Custom hook for managing verifier state and operations.
 */

import { useState, useCallback } from 'react';
import { verifierApi, VerifierProfile, VerificationHistoryResponse, VerifierDashboard, VerificationStatistics } from './verifier.api';

export interface UseVerifierState {
  profile: VerifierProfile | null;
  dashboard: VerifierDashboard | null;
  history: VerificationHistoryResponse | null;
  statistics: VerificationStatistics | null;
  verificationResult: any | null;
  loading: boolean;
  error: string | null;
  isRegistered: boolean;
}

export function useVerifier() {
  const [state, setState] = useState<UseVerifierState>({
    profile: null,
    dashboard: null,
    history: null,
    statistics: null,
    verificationResult: null,
    loading: false,
    error: null,
    isRegistered: false,
  });

  // Register as verifier
  const register = useCallback(async (data: any) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const profile = await verifierApi.registerVerifier(data);
      setState(prev => ({
        ...prev,
        profile,
        isRegistered: true,
        loading: false,
      }));
      return profile;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to register',
        loading: false,
      }));
      return null;
    }
  }, []);

  // Load profile
  const loadProfile = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const profile = await verifierApi.getProfile();
      setState(prev => ({
        ...prev,
        profile,
        isRegistered: true,
        loading: false,
      }));
      return profile;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to load profile',
        loading: false,
        isRegistered: false,
      }));
      return null;
    }
  }, []);

  // Update profile
  const updateProfile = useCallback(async (data: any) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const profile = await verifierApi.updateProfile(data);
      setState(prev => ({
        ...prev,
        profile,
        loading: false,
      }));
      return profile;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to update profile',
        loading: false,
      }));
      return null;
    }
  }, []);

  // Load dashboard
  const loadDashboard = useCallback(async () => {
    try {
      const dashboard = await verifierApi.getDashboard();
      setState(prev => ({ ...prev, dashboard }));
      return dashboard;
    } catch (error: any) {
      console.error('Failed to load dashboard:', error);
      return null;
    }
  }, []);

  // Load history
  const loadHistory = useCallback(async (filters?: any) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const history = await verifierApi.listHistory(filters);
      setState(prev => ({
        ...prev,
        history,
        loading: false,
      }));
      return history;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to load history',
        loading: false,
      }));
      return null;
    }
  }, []);

  // Search history
  const searchHistory = useCallback(async (query: string, limit?: number) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const history = await verifierApi.searchHistory(query, limit);
      setState(prev => ({
        ...prev,
        history,
        loading: false,
      }));
      return history;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to search history',
        loading: false,
      }));
      return null;
    }
  }, []);

  // Load statistics
  const loadStatistics = useCallback(async () => {
    try {
      const statistics = await verifierApi.getStatistics();
      setState(prev => ({ ...prev, statistics }));
      return statistics;
    } catch (error: any) {
      console.error('Failed to load statistics:', error);
      return null;
    }
  }, []);

  // Verify credential
  const verifyCredential = useCallback(async (token: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const result = await verifierApi.verifyCredential(token);
      setState(prev => ({
        ...prev,
        verificationResult: result,
        loading: false,
      }));
      return result;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to verify credential',
        loading: false,
      }));
      return null;
    }
  }, []);

  // Verify credential publicly
  const verifyCredentialPublic = useCallback(async (token: string) => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const result = await verifierApi.verifyCredentialPublic(token);
      setState(prev => ({
        ...prev,
        verificationResult: result,
        loading: false,
      }));
      return result;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to verify credential',
        loading: false,
      }));
      return null;
    }
  }, []);

  // Filter history
  const filterHistory = useCallback(async (result?: string, issuer?: string, startDate?: string, endDate?: string) => {
    await loadHistory({
      result,
      issuer_name: issuer,
      start_date: startDate,
      end_date: endDate,
    });
  }, [loadHistory]);

  // Clear verification result
  const clearVerificationResult = useCallback(() => {
    setState(prev => ({ ...prev, verificationResult: null }));
  }, []);

  return {
    ...state,
    register,
    loadProfile,
    updateProfile,
    loadDashboard,
    loadHistory,
    searchHistory,
    loadStatistics,
    verifyCredential,
    verifyCredentialPublic,
    filterHistory,
    clearVerificationResult,
  };
}
