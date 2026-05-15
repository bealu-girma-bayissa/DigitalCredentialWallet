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