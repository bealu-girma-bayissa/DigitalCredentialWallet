/**
 * Verifications Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { verificationsApi } from './verifications.api';

const VERIFICATIONS_QUERY_KEY = ['holder', 'verifications'];

export function useVerificationRequests() {
  return useQuery({
    queryKey: [...VERIFICATIONS_QUERY_KEY, 'requests'],
    queryFn: () => verificationsApi.getVerificationRequests(),
    staleTime: 5 * 60 * 1000,
  });
}

export function usePendingVerificationRequests() {
  return useQuery({
    queryKey: [...VERIFICATIONS_QUERY_KEY, 'requests', 'pending'],
    queryFn: () => verificationsApi.getPendingRequests(),
    staleTime: 2 * 60 * 1000,
  });
}

export function useVerificationHistory(limit?: number, offset?: number) {
  return useQuery({
    queryKey: [...VERIFICATIONS_QUERY_KEY, 'history', limit, offset],
    queryFn: () => verificationsApi.getVerificationHistory(limit, offset),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCredentialVerificationHistory(credentialId: string) {
  return useQuery({
    queryKey: [...VERIFICATIONS_QUERY_KEY, 'history', 'credential', credentialId],
    queryFn: () =>
      verificationsApi.getCredentialVerificationHistory(credentialId),
    staleTime: 5 * 60 * 1000,
    enabled: !!credentialId,
  });
}

export function useVerifierVerificationHistory(verifierId: string) {
  return useQuery({
    queryKey: [...VERIFICATIONS_QUERY_KEY, 'history', 'verifier', verifierId],
    queryFn: () =>
      verificationsApi.getVerifierVerificationHistory(verifierId),
    staleTime: 5 * 60 * 1000,
    enabled: !!verifierId,
  });
}

export function useRecentVerifications(limit: number = 10) {
  return useQuery({
    queryKey: [...VERIFICATIONS_QUERY_KEY, 'history', 'recent', limit],
    queryFn: () => verificationsApi.getRecentVerifications(limit),
    staleTime: 5 * 60 * 1000,
  });
}

export function useVerificationStats() {
  return useQuery({
    queryKey: [...VERIFICATIONS_QUERY_KEY, 'stats'],
    queryFn: () => verificationsApi.getVerificationStats(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useApproveVerificationRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      credentialIds,
    }: {
      requestId: string;
      credentialIds: string[];
    }) =>
      verificationsApi.approveVerificationRequest(requestId, credentialIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VERIFICATIONS_QUERY_KEY });
    },
  });
}

export function useRejectVerificationRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      requestId,
      reason,
    }: {
      requestId: string;
      reason?: string;
    }) => verificationsApi.rejectVerificationRequest(requestId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: VERIFICATIONS_QUERY_KEY });
    },
  });
}
