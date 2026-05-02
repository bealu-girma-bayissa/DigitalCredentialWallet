import { baseClient } from '@/core/api/baseClient';

export const dashboardApi = {
  getDashboardStats: async () => {
    const [usersResponse, issuersResponse, verifiersResponse, adminsResponse, holdersResponse, orgsResponse, auditResponse] = await Promise.all([
      baseClient.get('/users/manage/', { params: { page: 1, page_size: 1 } }),
      baseClient.get('/users/manage/', { params: { role: 'issuer', page: 1, page_size: 1 } }),
      baseClient.get('/users/manage/', { params: { role: 'verifier', page: 1, page_size: 1 } }),
      baseClient.get('/users/manage/', { params: { role: 'admin', page: 1, page_size: 1 } }),
      baseClient.get('/users/manage/', { params: { role: 'holder', page: 1, page_size: 1 } }),
      baseClient.get('/organizations/', { params: { page: 1, page_size: 1 } }),
      baseClient.get('/audit-logs/logs/', { params: { page: 1, page_size: 10 } }),
    ]);

    const orgData = orgsResponse.data;
    const auditData = auditResponse.data;

    return {
      totalUsers: usersResponse.data.count || usersResponse.data.total_users || usersResponse.data.results?.length || 0,
      activeUsers: usersResponse.data.count || 0, // Mocked as total mostly since there's no active stats directly currently
      totalHolders: holdersResponse.data.count || holdersResponse.data.results?.length || 0,
      totalVerifiers: verifiersResponse.data.count || verifiersResponse.data.results?.length || 0,
      totalIssuers: issuersResponse.data.count || issuersResponse.data.results?.length || 0,
      totalAdmins: adminsResponse.data.count || adminsResponse.data.results?.length || 0,
      totalOrganizations: orgData.count || orgData.total || orgData.organizations?.length || orgData.results?.length || 0,
      recentActivity: auditData.results || [],
    };
  },
};
