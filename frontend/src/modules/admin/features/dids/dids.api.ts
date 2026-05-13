/**
 * DIDs Management API Service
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
    const response = await baseClient.get<DID>(`/dids/${id}/`);
    return response.data;
  }

  async createDID(payload: DIDCreatePayload): Promise<DID> {
    const response = await baseClient.post<DID>('/dids/', payload);
    return response.data;
  }

  async updateDID(id: string, payload: Partial<DID>): Promise<DID> {
    const response = await baseClient.patch<DID>(`/dids/${id}/`, payload);
    return response.data;
  }

  async deleteDID(id: string): Promise<void> {
    await baseClient.delete(`/dids/${id}/`);
  }

  async exportDID(id: string): Promise<Blob> {
    try {
      const response = await baseClient.get(`/dids/${id}/export/`, { responseType: 'blob' });
      return response.data;
    } catch {
      const response = await baseClient.get<DID>(`/dids/${id}/`);
      return new Blob([JSON.stringify(response.data, null, 2)], {
        type: 'application/json',
      });
    }
  }
}

export const didsApi = new DIDsApi();
