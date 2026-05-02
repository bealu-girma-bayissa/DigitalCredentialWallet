import { baseClient } from '@/core/api/baseClient';
import { DashboardStats } from './dashboard.types';

export const dashboardApi = {
  /**
   * Get dashboard statistics - aggregate from credentials and requests for the current organization
   */
  getDashboardStats: async (organizationId?: string): Promise<DashboardStats> => {
    const orgParam = organizationId ? `?organization_id=${organizationId}` : '';
    const [credentialsRes, requestsRes] = await Promise.all([
      baseClient.get<any>(`/issuer/credentials/${orgParam}`),
      baseClient.get<any>(`/issuer/requests/${orgParam}`),
    ]);

    const credentials = credentialsRes.data.results || credentialsRes.data || [];
    const requests = requestsRes.data.results || requestsRes.data || [];

    return {
      totalCredentials: credentials.length,
      activeCredentials: credentials.filter((c: any) => c.status === 'active').length,
      revokedCredentials: credentials.filter((c: any) => c.status === 'revoked').length,
      pendingRequests: requests.filter((r: any) => r.status === 'pending').length,
      recentActivity: [],
    };
  },
};
