import { ApiClient, ApiError } from './api/client';
import { getApiConfig } from './api/config';
import type { DIDSummary as DID } from './api/types';
import { authService } from './authService';

class DIDService {
  private apiClient: ApiClient;

  constructor() {
    const config = getApiConfig();
    this.apiClient = new ApiClient(config);
  }

  /**
   * List all DIDs for the authenticated user
   */
  async listDIDs(): Promise<DID[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.get<DID[]>('/identity/dids/', token);
    } catch (error) {
      console.error('DIDService: List DIDs error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to list DIDs');
      }
      
      throw error;
    }
  }

  /**
   * Get DID details by ID
   */
  async getDID(id: string): Promise<DID> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.get<DID>(`/identity/dids/${id}/`, token);
    } catch (error) {
      console.error('DIDService: Get DID error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === 404) {
          throw new Error('DID not found.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to get DID');
      }
      
      throw error;
    }
  }
}

export const didService = new DIDService();
