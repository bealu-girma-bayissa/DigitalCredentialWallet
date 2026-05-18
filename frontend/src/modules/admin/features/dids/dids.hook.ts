/**
 * DIDs Management React Query Hooks
 * 
 * Backend endpoints:
 * - POST /dids/generate_issuer/  → createIssuerDID
 * - POST /dids/generate_holder/  → createHolderDID
 * - DELETE /dids/{did_string}/   → deleteDID
 * - GET /dids/{did_string}/resolve/ → exportDID
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { didsApi } from './dids.api';
import { DID, DIDCreatePayload } from './dids.types';
import { toast } from 'sonner';

const QUERY_KEYS = {
  dids: ['admin', 'dids'] as const,
  didDetail: (id: string) => ['admin', 'dids', id] as const,
};

export function useDIDs(page = 1, search?: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.dids, page, search],
    queryFn: () => didsApi.listDIDs(page, 25, search),
    staleTime: 30_000,
  });
}

export function useDIDDetail(didString: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.didDetail(didString!),
    queryFn: () => didsApi.getDID(didString!),
    enabled: !!didString,
  });
}

export function useCreateIssuerDID() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { organization_id: string; method: 'web' | 'ion'; domain?: string }) =>
      didsApi.createIssuerDID(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dids });
      toast.success('Issuer DID generated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || error.response?.data?.detail || 'Failed to generate issuer DID');
    },
  });
}

export function useCreateHolderDID() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (method: 'key' | 'web' = 'key') => didsApi.createHolderDID(method),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dids });
      toast.success('Holder DID generated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || error.response?.data?.detail || 'Failed to generate holder DID');
    },
  });
}

export function usePublishDID() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (didString: string) => didsApi.publishDID(didString),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dids });
      toast.success('DID published successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to publish DID');
    },
  });
}

export function useDeleteDID() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (didString: string) => didsApi.deleteDID(didString),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dids });
      toast.success('DID deleted from registry');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || error.response?.data?.detail || 'Failed to delete DID');
    },
  });
}

export function useExportDID() {
  return useMutation({
    mutationFn: (didString: string) => didsApi.exportDID(didString),
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `did-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('DID document exported');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || error.response?.data?.detail || 'Failed to export DID');
    },
  });
}