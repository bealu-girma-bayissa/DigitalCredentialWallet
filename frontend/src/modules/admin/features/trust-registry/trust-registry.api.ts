/**
 * Trust Registry API Service
 */
import { baseClient } from '@/core/api';
import { Accreditation, Authorization, AccreditationFormData, AuthorizationFormData } from './trust-registry.types';

class TrustRegistryApi {
  // ── Issuer Accreditations ──
  async listAccreditations(page = 1, pageSize = 25, statusFilter?: string) {
    const params: any = { page, page_size: pageSize };
    if (statusFilter) params.status = statusFilter;
    const response = await baseClient.get('/trust-registry/issuer-accreditations/', { params });
    return response.data;
  }

  async getAccreditation(id: string): Promise<Accreditation> {
    const response = await baseClient.get<Accreditation>(`/trust-registry/issuer-accreditations/${id}/`);
    return response.data;
  }

  async createAccreditation(data: AccreditationFormData): Promise<Accreditation> {
    const response = await baseClient.post<Accreditation>('/trust-registry/issuer-accreditations/', data);
    return response.data;
  }

  async updateAccreditation(id: string, data: Partial<AccreditationFormData>): Promise<Accreditation> {
    const response = await baseClient.patch<Accreditation>(`/trust-registry/issuer-accreditations/${id}/`, data);
    return response.data;
  }

  async deleteAccreditation(id: string): Promise<void> {
    await baseClient.delete(`/trust-registry/issuer-accreditations/${id}/`);
  }

  async approveAccreditation(id: string): Promise<Accreditation> {
    const response = await baseClient.post<Accreditation>(`/trust-registry/issuer-accreditations/${id}/approve/`);
    return response.data;
  }

  async rejectAccreditation(id: string, reason: string): Promise<Accreditation> {
    const response = await baseClient.post<Accreditation>(`/trust-registry/issuer-accreditations/${id}/reject/`, { reason });
    return response.data;
  }

  // ── Credential Type Authorizations ──
  async listAuthorizations(page = 1, pageSize = 25, statusFilter?: string) {
    const params: any = { page, page_size: pageSize };
    if (statusFilter) params.status = statusFilter;
    const response = await baseClient.get('/trust-registry/credential-type-authorizations/', { params });
    return response.data;
  }

  async getAuthorization(id: string): Promise<Authorization> {
    const response = await baseClient.get<Authorization>(`/trust-registry/credential-type-authorizations/${id}/`);
    return response.data;
  }

  async createAuthorization(data: AuthorizationFormData): Promise<Authorization> {
    const response = await baseClient.post<Authorization>('/trust-registry/credential-type-authorizations/', data);
    return response.data;
  }

  async updateAuthorization(id: string, data: Partial<AuthorizationFormData>): Promise<Authorization> {
    const response = await baseClient.patch<Authorization>(`/trust-registry/credential-type-authorizations/${id}/`, data);
    return response.data;
  }

  async deleteAuthorization(id: string): Promise<void> {
    await baseClient.delete(`/trust-registry/credential-type-authorizations/${id}/`);
  }

  async toggleAuthorizationStatus(id: string, status: 'active' | 'inactive'): Promise<Authorization> {
    const response = await baseClient.patch<Authorization>(`/trust-registry/credential-type-authorizations/${id}/`, { status });
    return response.data;
  }

  // ── Queries ──
  async queryTrustRegistry(params: { issuer_id?: string; verifier_id?: string; credential_type_id?: string }) {
    const response = await baseClient.get('/trust-registry/query/', { params });
    return response.data;
  }
}

export const trustRegistryApi = new TrustRegistryApi();