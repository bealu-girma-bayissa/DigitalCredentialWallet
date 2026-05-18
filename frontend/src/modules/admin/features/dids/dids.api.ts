/**
 * DIDs Management API Service
 * 
 * Backend: DIDViewSet at /api/dids/
 * - GET    /dids/                                       → list DIDs (paginated)
 * - GET    /dids/{did_string}/metadata/                 → get DID metadata
 * - GET    /dids/{did_string}/resolve/                  → resolve DID document
 * - GET    /dids/{did_string}/public_key/               → get public key
 * - GET    /dids/{did_string}/key_rotations/            → key rotation history
 * - GET    /dids/list_by_owner/                         → list DIDs by owner
 * - POST   /dids/generate_issuer/                       → generate issuer DID
 * - POST   /dids/generate_holder/                       → generate holder DID
 * - POST   /dids/{did_string}/publish/                  → publish DID
 * - DELETE /dids/{did_string}/                         → delete DID
 */
import { baseClient } from '@/core/api';
import { DID, DIDIssuerCreatePayload, DIDGenerateResponse, DIDPublishResponse, DIDResolveResponse, DIDMetadata } from './dids.types';

interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

class DIDsApi {
  async listDIDs(page = 1, pageSize = 25, search?: string) {
    const params: any = { page, page_size: pageSize };
    if (search) params.search = search;
    const response = await baseClient.get<PaginatedResponse<DID>>('/dids/', { params });
    return response.data;
  }

  async getDID(didString: string): Promise<DIDMetadata> {
    const response = await baseClient.get<DIDMetadata>(`/dids/${encodeURIComponent(didString)}/metadata/`);
    return response.data;
  }

  async createIssuerDID(payload: DIDIssuerCreatePayload): Promise<DIDGenerateResponse> {
    const response = await baseClient.post<DIDGenerateResponse>('/dids/generate_issuer/', payload);
    return response.data;
  }

  async createHolderDID(method: 'key' | 'web' = 'key'): Promise<DIDGenerateResponse> {
    const response = await baseClient.post<DIDGenerateResponse>('/dids/generate_holder/', { method });
    return response.data;
  }

  async publishDID(didString: string): Promise<DIDPublishResponse> {
    const response = await baseClient.post<DIDPublishResponse>(`/dids/${encodeURIComponent(didString)}/publish/`);
    return response.data;
  }

  async resolveDID(didString: string): Promise<DIDResolveResponse> {
    const response = await baseClient.get<DIDResolveResponse>(`/dids/${encodeURIComponent(didString)}/resolve/`);
    return response.data;
  }

  async getPublicKey(didString: string, keyId?: string): Promise<any> {
    const params: any = {};
    if (keyId) params.key_id = keyId;
    const response = await baseClient.get(`/dids/${encodeURIComponent(didString)}/public_key/`, { params });
    return response.data;
  }

  async getKeyRotations(didString: string): Promise<any> {
    const response = await baseClient.get(`/dids/${encodeURIComponent(didString)}/key_rotations/`);
    return response.data;
  }

  async listByOwner(method?: string, isPublished?: boolean): Promise<any> {
    const params: any = {};
    if (method) params.method = method;
    if (isPublished !== undefined) params.is_published = isPublished;
    const response = await baseClient.get('/dids/list_by_owner/', { params });
    return response.data;
  }

  async deleteDID(didString: string): Promise<void> {
    await baseClient.delete(`/dids/${encodeURIComponent(didString)}/`);
  }

  async exportDID(didString: string): Promise<Blob> {
    try {
      const response = await baseClient.get(`/dids/${encodeURIComponent(didString)}/resolve/`, { responseType: 'blob' });
      return response.data;
    } catch {
      const response = await baseClient.get<any>(`/dids/${encodeURIComponent(didString)}/metadata/`);
      return new Blob([JSON.stringify(response.data, null, 2)], {
        type: 'application/json',
      });
    }
  }
}

export const didsApi = new DIDsApi();