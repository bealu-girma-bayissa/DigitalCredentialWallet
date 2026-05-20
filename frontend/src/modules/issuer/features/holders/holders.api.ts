import { baseClient } from '@/core/api/baseClient';

export interface Holder {
  id: string;
  email: string;
  full_name: string;
  phone_number?: string;
  national_id?: string;
}

export const holdersApi = {
  /**
   * Search holders
   * GET /api/identity/users/?role=HOLDER&search={query}
   */
  searchHolders: async (query: string): Promise<Holder[]> => {
    const response = await baseClient.get<Holder[]>(
      `/users/manage/?role=HOLDER&search=${encodeURIComponent(query)}`
    );
    return response.data;
  },

  /**
   * Get holder by ID
   * GET /api/identity/users/{id}/
   */
  getHolder: async (id: string): Promise<Holder> => {
    const response = await baseClient.get<Holder>(`/users/manage/${id}/`);
    return response.data;
  },
};
