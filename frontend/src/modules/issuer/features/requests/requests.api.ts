import { baseClient } from '@/core/api/baseClient';
import { CredentialRequest } from './requests.types';

export const requestsApi = {
  /**
   * Get all credential requests for the current organization
   * GET /api/issuer/requests/?organization_id={org_id}
   */
  getRequests: async (organizationId?: string, filters?: any): Promise<CredentialRequest[]> => {
    const params = new URLSearchParams();
    // Only add organization_id if it's a valid value (not undefined, null, or 'None')
    if (organizationId && organizationId !== 'undefined' && organizationId !== 'None' && organizationId !== 'null') {
      params.append('organization_id', organizationId);
    }
    if (filters?.status) params.append('status', filters.status);
    if (filters?.credential_type) params.append('credential_type', filters.credential_type);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await baseClient.get<any>(`/issuer/requests/${query}`);
    return response.data.results || response.data || [];
  },

  /**
   * Get request by ID
   * GET /api/issuer/requests/{id}/
   */
  getRequest: async (id: string): Promise<CredentialRequest> => {
    const response = await baseClient.get<CredentialRequest>(`/issuer/requests/${id}/`);
    return response.data;
  },

  /**
   * Approve a credential request
   * POST /api/issuer/requests/{id}/approve/
   */
  approveRequest: async (id: string, notes?: string): Promise<CredentialRequest> => {
    const response = await baseClient.post<CredentialRequest>(
      `/issuer/requests/${id}/approve/`,
      {}
    );
    return response.data;
  },

  /**
   * Reject a credential request
   * POST /api/issuer/requests/{id}/reject/
   */
  rejectRequest: async (id: string, reason: string): Promise<CredentialRequest> => {
    const response = await baseClient.post<CredentialRequest>(
      `/issuer/requests/${id}/reject/`,
      { action: 'reject', reason }
    );
    return response.data;
  },
};
