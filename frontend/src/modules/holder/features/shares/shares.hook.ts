/**
 * Shares Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sharesApi } from './shares.api';
import type { ShareCredentialRequest } from './shares.types';

const SHARES_QUERY_KEY = ['holder', 'shares'];

export function useShares() {
  return useQuery({
    queryKey: SHARES_QUERY_KEY,
    queryFn: () => sharesApi.getShares(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCredentialShares(credentialId: string) {
  return useQuery({
    queryKey: [...SHARES_QUERY_KEY, 'credential', credentialId],
    queryFn: () => sharesApi.getCredentialShares(credentialId),
    staleTime: 5 * 60 * 1000,
    enabled: !!credentialId,
  });
}

export function useVerifierShares(verifierId: string) {
  return useQuery({
    queryKey: [...SHARES_QUERY_KEY, 'verifier', verifierId],
    queryFn: () => sharesApi.getVerifierShares(verifierId),
    staleTime: 5 * 60 * 1000,
    enabled: !!verifierId,
  });
}

export function useActiveShares() {
  return useQuery({
    queryKey: [...SHARES_QUERY_KEY, 'active'],
    queryFn: () => sharesApi.getActiveShares(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useExpiredShares() {
  return useQuery({
    queryKey: [...SHARES_QUERY_KEY, 'expired'],
    queryFn: () => sharesApi.getExpiredShares(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useShareStats() {
  return useQuery({
    queryKey: [...SHARES_QUERY_KEY, 'stats'],
    queryFn: () => sharesApi.getShareStats(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useShareCredential() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ShareCredentialRequest) =>
      sharesApi.shareCredential(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHARES_QUERY_KEY });
    },
  });
}

export function useRevokeShare() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (shareId: string) => sharesApi.revokeShare(shareId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHARES_QUERY_KEY });
    },
  });
}

export function useRevokeCredentialShares() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentialId: string) =>
      sharesApi.revokeCredentialShares(credentialId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHARES_QUERY_KEY });
    },
  });
}

export function useRevokeVerifierShares() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (verifierId: string) =>
      sharesApi.revokeVerifierShares(verifierId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHARES_QUERY_KEY });
    },
  });
}
