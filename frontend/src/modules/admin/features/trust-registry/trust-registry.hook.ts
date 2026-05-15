/**
 * Trust Registry React Query Hooks
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { trustRegistryApi } from './trust-registry.api';
import { toast } from 'sonner';

const QUERY_KEYS = {
  accreditations: ['trust-registry', 'accreditations'] as const,
  authorizations: ['trust-registry', 'authorizations'] as const,
};

export function useAccreditations(page = 1, statusFilter?: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.accreditations, page, statusFilter],
    queryFn: () => trustRegistryApi.listAccreditations(page, 25, statusFilter),
    staleTime: 30_000,
  });
}

export function useAccreditationDetail(id: string | undefined) {
  return useQuery({
    queryKey: [...QUERY_KEYS.accreditations, id],
    queryFn: () => trustRegistryApi.getAccreditation(id!),
    enabled: !!id,
  });
}

export function useAuthorizations(page = 1, statusFilter?: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.authorizations, page, statusFilter],
    queryFn: () => trustRegistryApi.listAuthorizations(page, 25, statusFilter),
    staleTime: 30_000,
  });
}

export function useToggleAuthorizationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'active' | 'inactive' }) =>
      trustRegistryApi.toggleAuthorizationStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.authorizations });
      toast.success('Authorization status updated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to update authorization status');
    },
  });
}

export function useCreateAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => trustRegistryApi.createAccreditation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.accreditations });
      toast.success('Accreditation created');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to create accreditation');
    },
  });
}

export function useDeleteAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => trustRegistryApi.deleteAccreditation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.accreditations });
      toast.success('Accreditation deleted');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to delete accreditation');
    },
  });
}

export function useApproveAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => trustRegistryApi.approveAccreditation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.accreditations });
      toast.success('Accreditation approved');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to approve accreditation');
    },
  });
}

export function useRejectAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => trustRegistryApi.rejectAccreditation(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.accreditations });
      toast.success('Accreditation rejected');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to reject accreditation');
    },
  });
}

export function useCreateAuthorization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => trustRegistryApi.createAuthorization(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.authorizations });
      toast.success('Authorization created');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to create authorization');
    },
  });
}

export function useDeleteAuthorization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => trustRegistryApi.deleteAuthorization(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.authorizations });
      toast.success('Authorization deleted');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to delete authorization');
    },
  });
}