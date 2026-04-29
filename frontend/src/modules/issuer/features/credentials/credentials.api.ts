import { baseClient } from '@/core/api/baseClient';
import { Credential } from './credentials.types';

export const credentialsApi = {
  /**
   * Get all credentials for the current organization
   * GET /api/issuer/credentials/?organization_id={org_id}
   */
  getCredentials: async (organizationId?: string, status?: string): Promise<Credential[]> => {
    const params = new URLSearchParams();
    if (organizationId) params.append('organization_id', organizationId);
    if (status) params.append('status', status);
    const query = params.toString() ? `?${params.toString()}` : '';
    const response = await baseClient.get<any>(`/issuer/credentials/${query}`);
    return response.data.results || response.data || [];
  },

  /**
   * Get credential by ID
   * GET /api/credentials/{id}/
   */
  getCredential: async (id: string): Promise<Credential> => {
    const response = await baseClient.get<Credential>(`/issuer/credentials/${id}/`);
    return response.data;
  },

  revokeCredential: async (id: string, reason: string, revocationCode: string): Promise<Credential> => {
    const response = await baseClient.post<Credential>(
      `/issuer/credentials/${id}/revoke/`,
      { reason, revocation_code: revocationCode }
    );
    return response.data;
  },

  /**
   * Get credential statistics
   */
  getCredentialStats: async (): Promise<{
    total: number;
    active: number;
    revoked: number;
    expired: number;
  }> => {
    const response = await baseClient.get('/issuer/credentials/stats/');
    return response.data;
  },
};
