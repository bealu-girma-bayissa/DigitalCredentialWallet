/**
 * Admin Management Hooks
 * State management for organization and accreditation workflows
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { managementApi } from './management.api';
import type { Organization, IssuerAccreditation, CredentialTypeAuthorization } from './management.api';

const ADMIN_QUERY_KEY = ['admin'];
const MANAGEMENT_QUERY_KEY = [...ADMIN_QUERY_KEY, 'management'];
const ORGANIZATIONS_QUERY_KEY = [...MANAGEMENT_QUERY_KEY, 'organizations'];
const ACCREDITATIONS_QUERY_KEY = [...MANAGEMENT_QUERY_KEY, 'accreditations'];
const AUTHORIZATIONS_QUERY_KEY = [...MANAGEMENT_QUERY_KEY, 'authorizations'];

// Organizations
export function useOrganizations(page = 1, pageSize = 50) {
  return useQuery({
    queryKey: [...ORGANIZATIONS_QUERY_KEY, 'list', page, pageSize],
    queryFn: () => managementApi.listOrganizations(page, pageSize),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Organization>) => managementApi.createOrganization(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ORGANIZATIONS_QUERY_KEY });
    },
  });
}

// Accreditations
export function useAccreditations(page = 1, pageSize = 50) {
  return useQuery({
    queryKey: [...ACCREDITATIONS_QUERY_KEY, 'list', page, pageSize],
    queryFn: () => managementApi.listAccreditations(page, pageSize),
    staleTime: 5 * 60 * 1000,
  });
}

export function useApproveAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (accreditationId: string) => managementApi.approveAccreditation(accreditationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACCREDITATIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MANAGEMENT_QUERY_KEY });
    },
  });
}

export function useRejectAccreditation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ accreditationId, reason }: { accreditationId: string; reason?: string }) =>
      managementApi.rejectAccreditation(accreditationId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACCREDITATIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MANAGEMENT_QUERY_KEY });
    },
  });
}

// Authorizations
export function useAuthorizations(page = 1, pageSize = 50) {
  return useQuery({
    queryKey: [...AUTHORIZATIONS_QUERY_KEY, 'list', page, pageSize],
    queryFn: () => managementApi.listAuthorizations(page, pageSize),
    staleTime: 5 * 60 * 1000,
  });
}

export function useApproveAuthorization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (authorizationId: string) => managementApi.approveAuthorization(authorizationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AUTHORIZATIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MANAGEMENT_QUERY_KEY });
    },
  });
}

export function useRejectAuthorization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ authorizationId, reason }: { authorizationId: string; reason?: string }) =>
      managementApi.rejectAuthorization(authorizationId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AUTHORIZATIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: MANAGEMENT_QUERY_KEY });
    },
  });
}

export function useManagementStats(
  organizations: Organization[] = [],
  accreditations: IssuerAccreditation[] = [],
  authorizations: CredentialTypeAuthorization[] = []
) {
  const activeOrganizations = organizations.filter((o: any) => o.status === 'active' || o.is_active).length;
  const pendingAccreditations = accreditations.filter((a: any) => a.status === 'pending').length;
  const approvedAccreditations = accreditations.filter((a: any) => a.status === 'approved').length;
  const pendingAuthorizations = authorizations.filter((a: any) => a.status === 'pending').length;
  const approvedAuthorizations = authorizations.filter((a: any) => a.status === 'approved' || a.status === 'active').length;
  return {
    totalOrganizations: organizations.length,
    totalAccreditations: accreditations.length,
    pendingAccreditations,
    totalAuthorizations: authorizations.length,
    activeAuthorizations: approvedAuthorizations,
    total_organizations: organizations.length,
    active_organizations: activeOrganizations,
    pending_accreditations: pendingAccreditations,
    approved_accreditations: approvedAccreditations,
    pending_authorizations: pendingAuthorizations,
    approved_authorizations: approvedAuthorizations,
  };
}
