/**
 * Template-based Credential Issuance Hook
 */

import { useState, useCallback, useMemo } from 'react';
import { templateIssuanceApi } from './template-issuance.api';
import type {
  SingleCredentialIssuePayload,
  BulkCredentialIssuePayload,
  IssuedCredential,
  BulkIssuanceResponse,
  IssuanceStats,
  TemplateStats,
  HolderStats,
  RevocationStats,
  PerformanceMetrics,
  BulkValidationResult,
} from './template-issuance.api';

export interface UseTemplateIssuanceState {
  issuedCredentials: IssuedCredential[];
  isLoading: boolean;
  error: string | null;
  stats: IssuanceStats | null;
  templateStats: TemplateStats | null;
  holderStats: HolderStats | null;
  revocationStats: RevocationStats | null;
  performanceMetrics: PerformanceMetrics | null;
}

export interface UseTemplateIssuanceActions {
  issueSingleCredential: (templateId: string, payload: SingleCredentialIssuePayload) => Promise<IssuedCredential>;
  validateBulkCsv: (templateId: string, csvFile: File) => Promise<BulkValidationResult>;
  issueBulkCredentials: (templateId: string, payload: BulkCredentialIssuePayload) => Promise<BulkIssuanceResponse>;
  listIssuedCredentials: (templateId?: string, status?: string, startDate?: string, endDate?: string) => Promise<void>;
  getIssuedCredential: (credentialId: string) => Promise<IssuedCredential>;
  revokeCredential: (credentialId: string, reason?: string) => Promise<IssuedCredential>;
  expireCredential: (credentialId: string, reason?: string) => Promise<IssuedCredential>;
  setCredentialExpiry: (credentialId: string, expiryDays: number) => Promise<IssuedCredential>;
  fetchOrganizationStats: () => Promise<void>;
  fetchTemplateStats: (templateId: string) => Promise<void>;
  fetchHolderStats: () => Promise<void>;
  fetchRevocationStats: () => Promise<void>;
  fetchPerformanceMetrics: () => Promise<void>;
  clearError: () => void;
}

export function useTemplateIssuance(): [UseTemplateIssuanceState, UseTemplateIssuanceActions] {
  const [state, setState] = useState<UseTemplateIssuanceState>({
    issuedCredentials: [],
    isLoading: false,
    error: null,
    stats: null,
    templateStats: null,
    holderStats: null,
    revocationStats: null,
    performanceMetrics: null,
  });

  const setError = useCallback((error: string | null) => {
    setState((prev) => ({ ...prev, error }));
  }, []);

  const setLoading = useCallback((isLoading: boolean) => {
    setState((prev) => ({ ...prev, isLoading }));
  }, []);

  const issueSingleCredential = useCallback(
    async (templateId: string, payload: SingleCredentialIssuePayload): Promise<IssuedCredential> => {
      try {
        setLoading(true);
        setError(null);
        const credential = await templateIssuanceApi.issueSingleCredential(templateId, payload);
        setState((prev) => ({
          ...prev,
          issuedCredentials: [credential, ...prev.issuedCredentials],
        }));
        return credential;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to issue credential';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const validateBulkCsv = useCallback(
    async (templateId: string, csvFile: File): Promise<BulkValidationResult> => {
      try {
        setLoading(true);
        setError(null);
        return await templateIssuanceApi.validateBulkCsv(templateId, csvFile);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to validate CSV';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const issueBulkCredentials = useCallback(
    async (templateId: string, payload: BulkCredentialIssuePayload): Promise<BulkIssuanceResponse> => {
      try {
        setLoading(true);
        setError(null);
        const result = await templateIssuanceApi.issueBulkCredentials(templateId, payload);
        // Refresh credentials list
        await listIssuedCredentials(templateId);
        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to issue bulk credentials';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const listIssuedCredentials = useCallback(
    async (templateId?: string, status?: string, startDate?: string, endDate?: string): Promise<void> => {
      try {
        setLoading(true);
        setError(null);
        const credentials = await templateIssuanceApi.listIssuedCredentials(
          templateId,
          status,
          startDate,
          endDate
        );
        setState((prev) => ({
          ...prev,
          issuedCredentials: credentials,
        }));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to list credentials';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getIssuedCredential = useCallback(
    async (credentialId: string): Promise<IssuedCredential> => {
      try {
        setLoading(true);
        setError(null);
        return await templateIssuanceApi.getIssuedCredential(credentialId);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch credential';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const revokeCredential = useCallback(
    async (credentialId: string, reason?: string): Promise<IssuedCredential> => {
      try {
        setLoading(true);
        setError(null);
        const credential = await templateIssuanceApi.revokeCredential(credentialId, reason);
        setState((prev) => ({
          ...prev,
          issuedCredentials: prev.issuedCredentials.map((c) =>
            c.id === credentialId ? credential : c
          ),
        }));
        return credential;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to revoke credential';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const expireCredential = useCallback(
    async (credentialId: string, reason?: string): Promise<IssuedCredential> => {
      try {
        setLoading(true);
        setError(null);
        const credential = await templateIssuanceApi.expireCredential(credentialId, reason);
        setState((prev) => ({
          ...prev,
          issuedCredentials: prev.issuedCredentials.map((c) =>
            c.id === credentialId ? credential : c
          ),
        }));
        return credential;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to expire credential';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const setCredentialExpiry = useCallback(
    async (credentialId: string, expiryDays: number): Promise<IssuedCredential> => {
      try {
        setLoading(true);
        setError(null);
        const credential = await templateIssuanceApi.setCredentialExpiry(credentialId, expiryDays);
        setState((prev) => ({
          ...prev,
          issuedCredentials: prev.issuedCredentials.map((c) =>
            c.id === credentialId ? credential : c
          ),
        }));
        return credential;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to set expiry';
        setError(errorMessage);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const fetchOrganizationStats = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const stats = await templateIssuanceApi.getOrganizationStats();
      setState((prev) => ({
        ...prev,
        stats,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch stats';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTemplateStats = useCallback(
    async (templateId: string): Promise<void> => {
      try {
        setLoading(true);
        setError(null);
        const templateStats = await templateIssuanceApi.getTemplateStats(templateId);
        setState((prev) => ({
          ...prev,
          templateStats,
        }));
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch template stats';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const fetchHolderStats = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const holderStats = await templateIssuanceApi.getHolderStats();
      setState((prev) => ({
        ...prev,
        holderStats,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch holder stats';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRevocationStats = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const revocationStats = await templateIssuanceApi.getRevocationStats();
      setState((prev) => ({
        ...prev,
        revocationStats,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch revocation stats';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPerformanceMetrics = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const performanceMetrics = await templateIssuanceApi.getPerformanceMetrics();
      setState((prev) => ({
        ...prev,
        performanceMetrics,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch performance metrics';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const actions: UseTemplateIssuanceActions = useMemo(() => ({
    issueSingleCredential,
    validateBulkCsv,
    issueBulkCredentials,
    listIssuedCredentials,
    getIssuedCredential,
    revokeCredential,
    expireCredential,
    setCredentialExpiry,
    fetchOrganizationStats,
    fetchTemplateStats,
    fetchHolderStats,
    fetchRevocationStats,
    fetchPerformanceMetrics,
    clearError,
  }), [
    issueSingleCredential,
    validateBulkCsv,
    issueBulkCredentials,
    listIssuedCredentials,
    getIssuedCredential,
    revokeCredential,
    expireCredential,
    setCredentialExpiry,
    fetchOrganizationStats,
    fetchTemplateStats,
    fetchHolderStats,
    fetchRevocationStats,
    fetchPerformanceMetrics,
    clearError,
  ]);

  return [state, actions];
}