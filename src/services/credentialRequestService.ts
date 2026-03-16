import { ApiClient, ApiError } from './api/client';
import { getApiConfig } from './api/config';
import type { CredentialRequest } from './api/types';
import { authService } from './authService';

class CredentialRequestService {
  private apiClient: ApiClient;

  constructor() {
    const config = getApiConfig();
    this.apiClient = new ApiClient(config);
  }

  /**
   * List all credential requests for the authenticated user
   */
  async listRequests(): Promise<CredentialRequest[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      const response = await this.apiClient.get<CredentialRequest[] | { results?: CredentialRequest[]; data?: CredentialRequest[] }>('/credentials/requests/', token);
      
      // Defensive handling: backend might return array directly or wrapped in an object
      if (Array.isArray(response)) {
        return response;
      } else if (response && typeof response === 'object') {
        // Check for common pagination wrappers
        if ('results' in response && Array.isArray(response.results)) {
          return response.results;
        } else if ('data' in response && Array.isArray(response.data)) {
          return response.data;
        } else {
          console.warn('Unexpected response format from listRequests:', response);
          return [];
        }
      }
      
      return [];
    } catch (error) {
      console.error('CredentialRequestService: List requests error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to list credential requests');
      }
      
      throw error;
    }
  }

  /**
   * Create a new credential request
   */
  async createRequest(
    organizationId: string,
    credentialTypeId: string,
    requestData: Record<string, unknown>
  ): Promise<CredentialRequest> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.post<CredentialRequest>(
        '/credentials/requests/',
        {
          organization_id: organizationId,
          credential_type_id: credentialTypeId,
          request_data: requestData,
        },
        token
      );
    } catch (error) {
      console.error('CredentialRequestService: Create request error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === 400 && error.body?.errors) {
          const messages = Object.entries(error.body.errors)
            .map(([field, errors]) => `${field}: ${errors.join(', ')}`)
            .join('; ');
          throw new Error(`Validation failed: ${messages}`);
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to create credential request');
      }
      
      throw error;
    }
  }

  /**
   * Get credential request details by ID
   */
  async getRequest(id: string): Promise<CredentialRequest> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.get<CredentialRequest>(`/credentials/requests/${id}/`, token);
    } catch (error) {
      console.error('CredentialRequestService: Get request error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === 404) {
          throw new Error('Credential request not found.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to get credential request');
      }
      
      throw error;
    }
  }
}

export const credentialRequestService = new CredentialRequestService();
