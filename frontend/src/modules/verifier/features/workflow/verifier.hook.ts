/**
 * Verifier Workflow Hooks
 * State management for verifier operations including registration, verification, and history
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { verifierApi } from '../verification/verifier.api';
import type {
  VerifierProfile,
  VerificationHistoryItem,
  VerificationHistoryDetail,
  VerifierDashboard,
  VerificationStatistics,
  PublicVerificationResult,
} from '../verification/verifier.api';

const VERIFIER_QUERY_KEY = ['verifier'];
const WORKFLOW_QUERY_KEY = [...VERIFIER_QUERY_KEY, 'workflow'];
const PROFILE_QUERY_KEY = [...WORKFLOW_QUERY_KEY, 'profile'];
const HISTORY_QUERY_KEY = [...WORKFLOW_QUERY_KEY, 'history'];
const VERIFICATION_QUERY_KEY = [...WORKFLOW_QUERY_KEY, 'verification'];

// Profile Management
export function useVerifierProfile() {
  return useQuery({
    queryKey: [...PROFILE_QUERY_KEY, 'current'],
    queryFn: () => verifierApi.getProfile(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useRegisterVerifier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      organization_name: string;
      verifier_type: string;
      purpose: string;
      contact_email: string;
      contact_phone?: string;
    }) => verifierApi.registerVerifier(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<VerifierProfile>) => verifierApi.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
    },
  });
}

// Dashboard
export function useVerifierDashboard() {
  return useQuery({
    queryKey: [...WORKFLOW_QUERY_KEY, 'dashboard'],
    queryFn: () => verifierApi.getDashboard(),
    staleTime: 5 * 60 * 1000,
    refetchInterval: 10 * 60 * 1000,
  });
}

// Verification History
export function useVerificationHistory(filters?: {
  result?: string;
  issuer_name?: string;
  start_date?: string;
  end_date?: string;
  verification_method?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: [...HISTORY_QUERY_KEY, 'list', filters],
    queryFn: () => verifierApi.listHistory(filters),
    staleTime: 5 * 60 * 1000,
  });
}

export function useVerificationHistoryDetail(historyId: string) {
  return useQuery({
    queryKey: [...HISTORY_QUERY_KEY, 'detail', historyId],
    queryFn: () => verifierApi.getHistoryDetail(historyId),
    staleTime: 5 * 60 * 1000,
    enabled: !!historyId,
  });
}

export function useSearchVerificationHistory() {
  return useMutation({
    mutationFn: (params: { query: string; limit?: number }) =>
      verifierApi.searchHistory(params.query, params.limit),
  });
}

// Statistics
export function useVerificationStatistics() {
  return useQuery({
    queryKey: [...HISTORY_QUERY_KEY, 'statistics'],
    queryFn: () => verifierApi.getStatistics(),
    staleTime: 10 * 60 * 1000,
  });
}

// Verification Operations
export function useVerifyCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (verificationToken: string) => verifierApi.verifyCredential(verificationToken),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: HISTORY_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: WORKFLOW_QUERY_KEY });
    },
  });
}

export function useVerifyCredentialPublic() {
  return useMutation({
    mutationFn: (verificationToken: string) => verifierApi.verifyCredentialPublic(verificationToken),
  });
}

export function useVerifyCredentialByToken() {
  return useMutation({
    mutationFn: (token: string) => verifierApi.verifyCredentialByToken(token),
  });
}
