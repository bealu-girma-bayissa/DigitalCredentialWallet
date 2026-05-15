/**
 * DIDs Management API Service
 * 
 * Backend: DIDViewSet at /api/dids/
 * - GET    /dids/                              → list DIDs
 * - GET    /dids/{did_string}/resolve/         → resolve DID document
 * - POST   /dids/generate_issuer/               → generate issuer DID
 * - POST   /dids/generate_holder/               → generate holder DID
 * - POST   /dids/{did_string}/publish/          → publish DID
 * - GET    /dids/{did_string}/metadata/         → get DID metadata
 * - DELETE /dids/{did_string}/                  → delete DID
 */
import { baseClient } from '@/core/api';
import { DID, DIDCreatePayload } from './dids.types';

class DIDsApi {
  async listDIDs(page = 1, pageSize = 25, search?: string) {
    const params: any = { page, page_size: pageSize };
    if (search) params.search = search;
    const response = await baseClient.get('/dids/', { params });
    return response.data;
  }

  async getDID(id: string): Promise<DID> {
    // Backend uses did_string as lookup
    const response = await baseClient.get<DID>(`/dids/${id}/metadata/`);
    return response.data;
  }

  async createIssuerDID(organizationId: string, method: 'web' | 'ion' = 'web', domain?: string): Promise<any> {
    const payload: any = { organization_id: organizationId, method };
    if (domain) payload.domain = domain;
    const response = await baseClient.post('/dids/generate_issuer/', payload);
    return response.data;
  }

  async createHolderDID(method: 'key' | 'web' = 'key'): Promise<any> {
    const response = await baseClient.post('/dids/generate_holder/', { method });
    return response.data;
  }

  async publishDID(didString: string): Promise<any> {
    const response = await baseClient.post(`/dids/${encodeURIComponent(didString)}/publish/`);
    return response.data;
  }

  async resolveDID(didString: string): Promise<any> {
    const response = await baseClient.get(`/dids/${encodeURIComponent(didString)}/resolve/`);
    return response.data;
  }

  async deleteDID(id: string): Promise<void> {
    // id is the did_string
    await baseClient.delete(`/dids/${encodeURIComponent(id)}/`);
  }

  async exportDID(id: string): Promise<Blob> {
    try {
      const response = await baseClient.get(`/dids/${encodeURIComponent(id)}/resolve/`, { responseType: 'blob' });
      return response.data;
    } catch {
      const response = await baseClient.get<any>(`/dids/${encodeURIComponent(id)}/metadata/`);
      return new Blob([JSON.stringify(response.data, null, 2)], {
        type: 'application/json',
      });
    }
  }
}

export const didsApi = new DIDsApi();
</content>

<write_to_file>
<path>frontend/src/modules/admin/features/dids/dids.hook.ts</path>
<content>/**
 * DIDs Management React Query Hooks
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { didsApi } from './dids.api';
import { toast } from 'sonner';

const QUERY_KEYS = {
  dids: ['admin', 'dids'] as const,
};

export function useDIDs(page = 1, search?: string) {
  return useQuery({
    queryKey: [...QUERY_KEYS.dids, page, search],
    queryFn: () => didsApi.listDIDs(page, 25, search),
    staleTime: 30_000,
  });
}

export function useCreateIssuerDID() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ organizationId, method, domain }: { organizationId: string; method: 'web' | 'ion'; domain?: string }) =>
      didsApi.createIssuerDID(organizationId, method, domain),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dids });
      toast.success('Issuer DID generated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to generate DID');
    },
  });
}

export function useCreateHolderDID() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (method: 'key' | 'web' = 'key') => didsApi.createHolderDID(method),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dids });
      toast.success('Holder DID generated');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to generate holder DID');
    },
  });
}

export function usePublishDID() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (didString: string) => didsApi.publishDID(didString),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.dids });
      toast.success('DID published');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to publish DID');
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
      toast.error(error.response?.data?.error || 'Failed to delete DID');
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
      toast.error(error.response?.data?.error || 'Failed to export DID');
    },
  });
}
</content>

<write_to_file>
<path>frontend/src/modules/admin/features/dids/dids.types.ts</path>
<content>/**
 * DIDs Management Types
 * Matches backend DID model:
 * - did_string, method, owner_organization, owner_user
 * - is_published, published_at, publication_url
 */

export interface DID {
  id: string;
  did_string: string;
  method: 'key' | 'web' | 'ion';
  owner_organization?: string;
  owner_user?: string;
  is_published: boolean;
  published_at?: string;
  publication_url?: string;
  document?: DIDDocument;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface DIDDocument {
  id: string;
  did: string;
  version: string;
  document_json: Record<string, any>;
  is_published: boolean;
  published_at?: string;
  keys?: DIDKey[];
  created_at: string;
  updated_at: string;
}

export interface DIDKey {
  id: string;
  key_id: string;
  key_type: string;
  public_key_pem: string;
  purposes: string[];
  is_active: boolean;
  created_at: string;
  revoked_at?: string;
}

export interface DIDCreatePayload {
  method: 'key' | 'web' | 'ion';
  organization_id?: string;
  domain?: string;
}
</content>

<write_to_file>
<path>frontend/src/modules/admin/features/trust-registry/trust-registry.types.ts</path>
<content>/**
 * Trust Registry Types
 * Matches backend models:
 * - IssuerAccreditation: organization, issuer_did, status, accreditation_type, etc.
 * - CredentialTypeAuthorization: issuer_accreditation, credential_type, status, quotas
 * - VerifierAuthorization: organization, verifier_did, status, verification_scope
 */

export interface Accreditation {
  id: string;
  organization: string;
  organization_name?: string;
  issuer_did: string;
  status: 'pending' | 'approved' | 'suspended' | 'revoked' | 'expired';
  accreditation_type: 'full' | 'limited' | 'provisional';
  accreditation_level: number;
  trust_score: number;
  issued_at: string;
  valid_from: string;
  valid_until: string;
  is_valid: boolean;
  is_expired: boolean;
  accreditation_metadata?: Record<string, any>;
  accreditation_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CredentialTypeAuth {
  id: string;
  issuer_accreditation: string;
  issuer_name?: string;
  credential_type: string;
  credential_type_name?: string;
  status: 'pending' | 'approved' | 'suspended' | 'revoked';
  valid_from: string;
  valid_until: string;
  is_valid: boolean;
  can_issue: boolean;
  max_issuances_per_month?: number;
  issuances_this_month: number;
  total_issuances: number;
  authorization_metadata?: Record<string, any>;
  authorization_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface VerifierAuth {
  id: string;
  organization: string;
  organization_name?: string;
  verifier_did: string;
  status: 'pending' | 'approved' | 'suspended' | 'revoked';
  verification_scope: 'all' | 'limited' | 'specific';
  issued_at: string;
  valid_from: string;
  valid_until: string;
  is_valid: boolean;
  can_verify: boolean;
  max_verifications_per_day?: number;
  verifications_today: number;
  total_verifications: number;
  authorization_metadata?: Record<string, any>;
  authorization_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface AccreditationFormData {
  organization_id: string;
  issuer_did: string;
  valid_until: string;
  accreditation_type?: 'full' | 'limited' | 'provisional';
  accreditation_level?: number;
  notes?: string;
  metadata?: Record<string, any>;
}

export interface AuthorizationFormData {
  issuer_accreditation_id: string;
  credential_type_id: string;
  valid_until: string;
  max_issuances_per_month?: number;
  notes?: string;
  metadata?: Record<string, any>;
}
</content>

<write_to_file>
<path>frontend/src/modules/admin/features/trust-registry/trust-registry.api.ts</path>
<content>/**
 * Trust Registry API Service
 * 
 * Backend endpoints at /api/trust-registry/:
 * - IssuerAccreditationViewSet
 * - CredentialTypeAuthorizationViewSet
 * - VerifierAuthorizationViewSet
 * - TrustRegistryQueryViewSet
 */
import { baseClient } from '@/core/api';

class TrustRegistryApi {
  // ── Issuer Accreditations ──
  async listAccreditations(page = 1, pageSize = 25, statusFilter?: string) {
    const params: any = { page, page_size: pageSize };
    if (statusFilter) params.status = statusFilter;
    const response = await baseClient.get('/trust-registry/issuer-accreditations/', { params });
    return response.data;
  }

  async getAccreditation(id: string) {
    const response = await baseClient.get(`/trust-registry/issuer-accreditations/${id}/`);
    return response.data;
  }

  async createAccreditation(data: any) {
    const response = await baseClient.post('/trust-registry/issuer-accreditations/', data);
    return response.data;
  }

  async deleteAccreditation(id: string) {
    await baseClient.delete(`/trust-registry/issuer-accreditations/${id}/`);
  }

  async approveAccreditation(id: string) {
    const response = await baseClient.post(`/trust-registry/issuer-accreditations/${id}/approve/`);
    return response.data;
  }

  async rejectAccreditation(id: string, reason: string) {
    // Backend uses 'revoke' action for rejection
    const response = await baseClient.post(`/trust-registry/issuer-accreditations/${id}/revoke/`, { reason });
    return response.data;
  }

  async suspendAccreditation(id: string, reason: string) {
    const response = await baseClient.post(`/trust-registry/issuer-accreditations/${id}/suspend/`, { reason });
    return response.data;
  }

  async renewAccreditation(id: string, validUntil: string) {
    const response = await baseClient.post(`/trust-registry/issuer-accreditations/${id}/renew/`, { valid_until: validUntil });
    return response.data;
  }

  async getAccreditationAuditLogs(id: string) {
    const response = await baseClient.get(`/trust-registry/issuer-accreditations/${id}/audit-logs/`);
    return response.data;
  }

  // ── Credential Type Authorizations ──
  async listAuthorizations(page = 1, pageSize = 25, statusFilter?: string) {
    const params: any = { page, page_size: pageSize };
    if (statusFilter) params.status = statusFilter;
    const response = await baseClient.get('/trust-registry/credential-type-authorizations/', { params });
    return response.data;
  }

  async getAuthorization(id: string) {
    const response = await baseClient.get(`/trust-registry/credential-type-authorizations/${id}/`);
    return response.data;
  }

  async createAuthorization(data: any) {
    const response = await baseClient.post('/trust-registry/credential-type-authorizations/', data);
    return response.data;
  }

  async deleteAuthorization(id: string) {
    await baseClient.delete(`/trust-registry/credential-type-authorizations/${id}/`);
  }

  async approveAuthorization(id: string) {
    const response = await baseClient.post(`/trust-registry/credential-type-authorizations/${id}/approve/`);
    return response.data;
  }

  // ── Queries ──
  async getIssuerStatus(issuerDid: string) {
    const response = await baseClient.get('/trust-registry/query/issuer-status/', { params: { issuer_did: issuerDid } });
    return response.data;
  }

  async checkCanIssue(issuerDid: string, credentialTypeId: string) {
    const response = await baseClient.get('/trust-registry/query/can-issue/', {
      params: { issuer_did: issuerDid, credential_type_id: credentialTypeId }
    });
    return response.data;
  }
}

export const trustRegistryApi = new TrustRegistryApi();
</content>

<write_to_file>
<path>frontend/src/modules/admin/features/trust-registry/trust-registry.hook.ts</path>
<content>/**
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