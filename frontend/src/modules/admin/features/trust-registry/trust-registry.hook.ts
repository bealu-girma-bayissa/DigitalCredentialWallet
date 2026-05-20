/**
 * Trust Registry React Query Hooks
 * 
 * Backend endpoints:
 * - IssuerAccreditations: create, approve, suspend, revoke, renew, delete
 * - CredentialTypeAuthorizations: create, approve, suspend, revoke, delete, toggle
 * - VerifierAuthorizations: create, approve, suspend, revoke
 * - Query endpoints: issuer-status, verifier-status, can-issue, etc.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { trustRegistryApi } from './trust-registry.api';
import { CreateIssuerAccreditationPayload, CreateCredentialTypeAuthorizationPayload } from './trust-registry.types';
import { toast } from 'sonner';

const QUERY_KEYS = {
  accreditations: ['trust-registry', 'accreditations'] as const,
  authorizations: ['trust-registry', 'authorizations'] as const,
  verifierAuthorizations: ['trust-registry', 'verifier-authorizations'] as const,
  query: ['trust-registry', 'query'] as const,
};

// ── Accreditations ──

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

export function useCreateAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateIssuerAccreditationPayload) => trustRegistryApi.createAccreditation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.accreditations });
      toast.success('Accreditation created successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || error.response?.data?.detail || 'Failed to create accreditation');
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

export function useSuspendAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      trustRegistryApi.suspendAccreditation(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.accreditations });
      toast.success('Accreditation suspended');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to suspend accreditation');
    },
  });
}

export function useRevokeAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      trustRegistryApi.revokeAccreditation(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.accreditations });
      toast.success('Accreditation revoked');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to revoke accreditation');
    },
  });
}

export function useRejectAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      trustRegistryApi.revokeAccreditation(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.accreditations });
      toast.success('Accreditation rejected');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to reject accreditation');
    },
  });
}

// ── Credential Type Authorizations ──

export function useAuthorizations(page = 1, statusFilter?: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.authorizations, page, statusFilter],
    queryFn: () => trustRegistryApi.listAuthorizations(page, 25, statusFilter),
    staleTime: 30_000,
  });
}

export function useCreateAuthorization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateCredentialTypeAuthorizationPayload) => trustRegistryApi.createAuthorization(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.authorizations });
      toast.success('Authorization created');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || error.response?.data?.detail || 'Failed to create authorization');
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

export function useApproveAuthorization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => trustRegistryApi.approveAuthorization(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.authorizations });
      toast.success('Authorization approved');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to approve authorization');
    },
  });
}

export function useToggleAuthorizationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'approved' | 'suspended' }) => {
      // Backend: PATCH /credential-type-authorizations/{id}/ with status field
      return trustRegistryApi.updateAuthorization(id, {
        status,
      } as any);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.authorizations });
      toast.success('Authorization status updated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to update authorization status');
    },
  });
}
