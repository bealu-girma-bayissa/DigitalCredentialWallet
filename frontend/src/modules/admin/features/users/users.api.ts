import { baseClient } from '@/core/api/baseClient';

export const usersApi = {
  listUsers: async (page = 1, pageSize = 25, role?: string) => {
    const params: any = { page, page_size: pageSize };
    if (role) params.role = role;
    const response = await baseClient.get('/users/manage/', { params });
    return response.data;
  },

  createUser: async (userData: any) => {
    const response = await baseClient.post('/users/', userData);
    return response.data;
  },

  getUserDetails: async (userId: string) => {
    const response = await baseClient.get(`/users/manage/${userId}/`);
    return response.data;
  },

  updateUser: async (userId: string, updates: any) => {
    const response = await baseClient.patch(`/users/manage/${userId}/`, updates);
    return response.data;
  },

  deleteUser: async (userId: string) => {
    await baseClient.delete(`/users/manage/${userId}/`);
  },

  listRoles: async () => {
    const response = await baseClient.get('/roles/');
    return response.data;
  },

  searchHolderByNationalId: async (nationalId: string) => {
    const response = await baseClient.get('/admin/holders/search/', { params: { national_id: nationalId } });
    return response.data;
  },

  deactivateHolder: async (userId: string) => {
    const response = await baseClient.post(`/admin/holders/${userId}/deactivate/`);
    return response.data;
  },

  activateHolder: async (userId: string) => {
    const response = await baseClient.post(`/admin/holders/${userId}/activate/`);
    return response.data;
  },

  suspendUser: async (userId: string) => {
    const response = await baseClient.post(`/admin/users/${userId}/suspend/`);
    return response.data;
  },

  reactivateUser: async (userId: string) => {
    const response = await baseClient.post(`/admin/users/${userId}/reactivate/`);
    return response.data;
  },
};
