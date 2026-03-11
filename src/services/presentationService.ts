import { ApiClient, ApiError } from './api/client';
import { getApiConfig } from './api/config';
import type { Presentation } from './api/types';
import { authService } from './authService';

class PresentationService {
  private apiClient: ApiClient;

  constructor() {
    const config = getApiConfig();
    this.apiClient = new ApiClient(config);
  }

  /**
   * List all presentations for the authenticated user
   */
  async listPresentations(): Promise<Presentation[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.get<Presentation[]>('/verifications/presentations/', token);
    } catch (error) {
      console.error('PresentationService: List presentations error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to list presentations');
      }
      
      throw error;
    }
  }

  /**
   * Create a new presentation
   */
  async createPresentation(
    credentialIds: string[],
    verifierOrgId: string,
    verificationRequestId?: string
  ): Promise<Presentation> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.post<Presentation>(
        '/verifications/presentations/',
        {
          credential_ids: credentialIds,
          verifier_org_id: verifierOrgId,
          verification_request_id: verificationRequestId,
        },
        token
      );
    } catch (error) {
      console.error('PresentationService: Create presentation error:', error);
      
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
        throw new Error(error.body?.detail || 'Failed to create presentation');
      }
      
      throw error;
    }
  }

  /**
   * Get presentation details by ID
   */
  async getPresentation(id: string): Promise<Presentation> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.get<Presentation>(`/verifications/presentations/${id}/`, token);
    } catch (error) {
      console.error('PresentationService: Get presentation error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === 404) {
          throw new Error('Presentation not found.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to get presentation');
      }
      
      throw error;
    }
  }
}

export const presentationService = new PresentationService();
