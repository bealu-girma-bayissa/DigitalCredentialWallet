/**
 * DIDs Management React Query Hooks
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { didsApi } from './dids.api';
import { DIDCreatePayload } from './dids.types';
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

export function useDIDDetail(id: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.didDetail(id!),
    queryFn: () => didsApi.getDID(id!),
    enabled: !!id,
  });
}

export function useCreateDID() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: DIDCreatePayload) => didsApi.createDID(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dids });
      toast.success('DID created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create DID');
    },
  });
}

export function useDeleteDID() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => didsApi.deleteDID(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dids });
      toast.success('DID deleted');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete DID');
    },
  });
}

export function useExportDID() {
  return useMutation({
    mutationFn: (id: string) => didsApi.exportDID(id),
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `did-${Date.now()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('DID exported');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to export DID');
    },
  });
}