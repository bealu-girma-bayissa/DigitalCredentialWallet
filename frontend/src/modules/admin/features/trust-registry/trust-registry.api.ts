/**
 * Trust Registry API Service
 * 
 * Backend endpoints at /api/trust-registry/:
 * 
 * IssuerAccreditationViewSet:
 *   GET    /issuer-accreditations/            → list accreditations
 *   POST   /issuer-accreditations/            → create accreditation
 *   GET    /issuer-accreditations/{id}/       → get accreditation
 *   PATCH  /issuer-accreditations/{id}/       → update accreditation
 *   DELETE /issuer-accreditations/{id}/       → delete accreditation
 *   POST   /issuer-accreditations/{id}/approve/  → approve
 *   POST   /issuer-accreditations/{id}/suspend/  → suspend
 *   POST   /issuer-accreditations/{id}/revoke/   → revoke
 *   POST   /issuer-accreditations/{id}/renew/    → renew
 *   GET    /issuer-accreditations/{id}/audit-logs/ → audit logs
 * 
 * CredentialTypeAuthorizationViewSet:
 *   GET    /credential-type-authorizations/            → list authorizations
 *   POST   /credential-type-authorizations/            → create authorization
 *   GET    /credential-type-authorizations/{id}/       → get authorization
 *   PATCH  /credential-type-authorizations/{id}/       → update authorization
 *   DELETE /credential-type-authorizations/{id}/       → delete authorization
 *   POST   /credential-type-authorizations/{id}/approve/  → approve
 *   POST   /credential-type-authorizations/{id}/suspend/  → suspend
 *   POST   /credential-type-authorizations/{id}/revoke/   → revoke
 * 
 * VerifierAuthorizationViewSet:
 *   GET    /verifier-authorizations/            → list verifier authorizations
 *   POST   /verifier-authorizations/            → create verifier authorization
 *   GET    /verifier-authorizations/{id}/       → get verifier authorization
 *   PATCH  /verifier-authorizations/{id}/       → update
 *   DELETE /verifier-authorizations/{id}/       → delete
 *   POST   /verifier-authorizations/{id}/approve/  → approve
 *   POST   /verifier-authorizations/{id}/suspend/  → suspend
 *   POST   /verifier-authorizations/{id}/revoke/   → revoke
 * 
 * TrustRegistryQueryViewSet:
 *   GET    /query/issuer-status/?issuer_did=...        → issuer status
 *   GET    /query/verifier-status/?verifier_did=...    → verifier status
 *   GET    /query/can-issue/?issuer_did=...&credential_type_id=...  → can issue
 *   GET    /query/accredited-issuers/                  → list accredited issuers
 *   GET    /query/authorized-verifiers/                → list authorized verifiers
 */
import { baseClient } from '@/core/api';
import {
  IssuerAccreditation,
  CreateIssuerAccreditationPayload,
  CredentialTypeAuthorization,
  CreateCredentialTypeAuthorizationPayload,
  VerifierAuthorization,
  CreateVerifierAuthorizationPayload,
  AccreditationAuditLog,
  TrustRegistryStatus,
  VerifierStatus,
} from './trust-registry.types';

interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

class TrustRegistryApi {
  // ── Issuer Accreditations ──
  async listAccreditations(page = 1, pageSize = 25, statusFilter?: string) {
    const params: any = { page, page_size: pageSize };
    if (statusFilter && statusFilter !== 'all') params.status = statusFilter;
    const response = await baseClient.get<PaginatedResponse<IssuerAccreditation>>(
      '/trust-registry/issuer-accreditations/', { params }
    );
    return response.data;
  }

  async getAccreditation(id: string): Promise<IssuerAccreditation> {
    const response = await baseClient.get<IssuerAccreditation>(
      `/trust-registry/issuer-accreditations/${id}/`
    );
    return response.data;
  }

  async createAccreditation(data: CreateIssuerAccreditationPayload): Promise<IssuerAccreditation> {
    const response = await baseClient.post<IssuerAccreditation>(
      '/trust-registry/issuer-accreditations/', data
    );
    return response.data;
  }

  async updateAccreditation(id: string, data: Partial<CreateIssuerAccreditationPayload>): Promise<IssuerAccreditation> {
    const response = await baseClient.patch<IssuerAccreditation>(
      `/trust-registry/issuer-accreditations/${id}/`, data
    );
    return response.data;
  }

  async deleteAccreditation(id: string): Promise<void> {
    await baseClient.delete(`/trust-registry/issuer-accreditations/${id}/`);
  }

  async approveAccreditation(id: string, notes?: string): Promise<IssuerAccreditation> {
    const payload = notes ? { notes } : {};
    const response = await baseClient.post<IssuerAccreditation>(
      `/trust-registry/issuer-accreditations/${id}/approve/`, payload
    );
    return response.data;
  }

  async suspendAccreditation(id: string, reason: string): Promise<IssuerAccreditation> {
    const response = await baseClient.post<IssuerAccreditation>(
      `/trust-registry/issuer-accreditations/${id}/suspend/`, { reason }
    );
    return response.data;
  }

  async revokeAccreditation(id: string, reason: string): Promise<IssuerAccreditation> {
    const response = await baseClient.post<IssuerAccreditation>(
      `/trust-registry/issuer-accreditations/${id}/revoke/`, { reason }
    );
    return response.data;
  }

  async renewAccreditation(id: string, validUntil: string): Promise<IssuerAccreditation> {
    const response = await baseClient.post<IssuerAccreditation>(
      `/trust-registry/issuer-accreditations/${id}/renew/`, { valid_until: validUntil }
    );
    return response.data;
  }

  async getAccreditationAuditLogs(id: string): Promise<AccreditationAuditLog[]> {
    const response = await baseClient.get<AccreditationAuditLog[]>(
      `/trust-registry/issuer-accreditations/${id}/audit-logs/`
    );
    return response.data;
  }

  // ── Credential Type Authorizations ──
  async listAuthorizations(page = 1, pageSize = 25, statusFilter?: string) {
    const params: any = { page, page_size: pageSize };
    if (statusFilter && statusFilter !== 'all') params.status = statusFilter;
    const response = await baseClient.get<PaginatedResponse<CredentialTypeAuthorization>>(
      '/trust-registry/credential-type-authorizations/', { params }
    );
    return response.data;
  }

  async getAuthorization(id: string): Promise<CredentialTypeAuthorization> {
    const response = await baseClient.get<CredentialTypeAuthorization>(
      `/trust-registry/credential-type-authorizations/${id}/`
    );
    return response.data;
  }

  async createAuthorization(data: CreateCredentialTypeAuthorizationPayload): Promise<CredentialTypeAuthorization> {
    const response = await baseClient.post<CredentialTypeAuthorization>(
      '/trust-registry/credential-type-authorizations/', data
    );
    return response.data;
  }

  async updateAuthorization(id: string, data: Partial<CreateCredentialTypeAuthorizationPayload>): Promise<CredentialTypeAuthorization> {
    const response = await baseClient.patch<CredentialTypeAuthorization>(
      `/trust-registry/credential-type-authorizations/${id}/`, data
    );
    return response.data;
  }

  async deleteAuthorization(id: string): Promise<void> {
    await baseClient.delete(`/trust-registry/credential-type-authorizations/${id}/`);
  }

  async approveAuthorization(id: string): Promise<CredentialTypeAuthorization> {
    const response = await baseClient.post<CredentialTypeAuthorization>(
      `/trust-registry/credential-type-authorizations/${id}/approve/`
    );
    return response.data;
  }

  async suspendAuthorization(id: string, reason: string): Promise<CredentialTypeAuthorization> {
    const response = await baseClient.post<CredentialTypeAuthorization>(
      `/trust-registry/credential-type-authorizations/${id}/suspend/`, { reason }
    );
    return response.data;
  }

  async revokeAuthorization(id: string, reason: string): Promise<CredentialTypeAuthorization> {
    const response = await baseClient.post<CredentialTypeAuthorization>(
      `/trust-registry/credential-type-authorizations/${id}/revoke/`, { reason }
    );
    return response.data;
  }

  // ── Verifier Authorizations ──
  async listVerifierAuthorizations(page = 1, pageSize = 25) {
    const params: any = { page, page_size: pageSize };
    const response = await baseClient.get<PaginatedResponse<VerifierAuthorization>>(
      '/trust-registry/verifier-authorizations/', { params }
    );
    return response.data;
  }

  async getVerifierAuthorization(id: string): Promise<VerifierAuthorization> {
    const response = await baseClient.get<VerifierAuthorization>(
      `/trust-registry/verifier-authorizations/${id}/`
    );
    return response.data;
  }

  async createVerifierAuthorization(data: CreateVerifierAuthorizationPayload): Promise<VerifierAuthorization> {
    const response = await baseClient.post<VerifierAuthorization>(
      '/trust-registry/verifier-authorizations/', data
    );
    return response.data;
  }

  async approveVerifierAuthorization(id: string): Promise<VerifierAuthorization> {
    const response = await baseClient.post<VerifierAuthorization>(
      `/trust-registry/verifier-authorizations/${id}/approve/`
    );
    return response.data;
  }

  async suspendVerifierAuthorization(id: string, reason: string): Promise<VerifierAuthorization> {
    const response = await baseClient.post<VerifierAuthorization>(
      `/trust-registry/verifier-authorizations/${id}/suspend/`, { reason }
    );
    return response.data;
  }

  async revokeVerifierAuthorization(id: string, reason: string): Promise<VerifierAuthorization> {
    const response = await baseClient.post<VerifierAuthorization>(
      `/trust-registry/verifier-authorizations/${id}/revoke/`, { reason }
    );
    return response.data;
  }

  // ── Trust Registry Queries ──
  async queryIssuerStatus(issuerDid: string): Promise<TrustRegistryStatus> {
    const response = await baseClient.get<TrustRegistryStatus>(
      '/trust-registry/query/issuer-status/', { params: { issuer_did: issuerDid } }
    );
    return response.data;
  }

  async queryVerifierStatus(verifierDid: string): Promise<VerifierStatus> {
    const response = await baseClient.get<VerifierStatus>(
      '/trust-registry/query/verifier-status/', { params: { verifier_did: verifierDid } }
    );
    return response.data;
  }

  async queryCanIssue(issuerDid: string, credentialTypeId: string): Promise<{ can_issue: boolean }> {
    const response = await baseClient.get<{ can_issue: boolean }>(
      '/trust-registry/query/can-issue/', {
        params: { issuer_did: issuerDid, credential_type_id: credentialTypeId }
      }
    );
    return response.data;
  }

  async listAccreditedIssuers(): Promise<IssuerAccreditation[]> {
    const response = await baseClient.get<IssuerAccreditation[]>(
      '/trust-registry/query/accredited-issuers/'
    );
    return response.data;
  }

  async listAuthorizedVerifiers(): Promise<VerifierAuthorization[]> {
    const response = await baseClient.get<VerifierAuthorization[]>(
      '/trust-registry/query/authorized-verifiers/'
    );
    return response.data;
  }
}

export const trustRegistryApi = new TrustRegistryApi();