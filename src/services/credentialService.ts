import { ActivityItem, StoredCredential, VerifiableCredential } from '../types/credential';
import { ApiClient, ApiError } from './api/client';
import { getApiConfig } from './api/config';
import type { Credential, CredentialStatus } from './api/types';
import { authService } from './authService';
import { storageService } from './storageService';

class CredentialService {
  private readonly CREDENTIALS_KEY = 'stored_credentials';
  private readonly ACTIVITY_KEY = 'activity_items';
  private apiClient: ApiClient;

  constructor() {
    const config = getApiConfig();
    this.apiClient = new ApiClient(config);
  }

  // ============================================================================
  // Backend API Methods
  // ============================================================================

  /**
   * List credentials from backend API with optional status filter
   */
  async listCredentials(status?: CredentialStatus): Promise<Credential[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        // If not authenticated, return cached credentials
        console.log('Not authenticated, returning cached credentials');
        return [];
      }

      const path = status ? `/credentials/?status=${status}` : '/credentials/';
      const response = await this.apiClient.get<Credential[] | { results?: Credential[]; data?: Credential[] }>(path, token);
      
      // Defensive handling: backend might return array directly or wrapped in an object
      let credentials: Credential[] = [];
      if (Array.isArray(response)) {
        credentials = response;
      } else if (response && typeof response === 'object') {
        // Check for common pagination wrappers
        if ('results' in response && Array.isArray(response.results)) {
          credentials = response.results;
        } else if ('data' in response && Array.isArray(response.data)) {
          credentials = response.data;
        } else {
          console.warn('Unexpected response format from listCredentials:', response);
        }
      }
      
      // Cache credentials for offline use
      await this.cacheCredentials(credentials);
      
      return credentials;
    } catch (error) {
      console.error('CredentialService: List credentials error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === -1) {
          // Network error - use cached data
          console.log('Offline mode: using cached credentials');
          return await this.getCachedCredentials(status);
        }
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        throw new Error(error.body?.detail || 'Failed to list credentials');
      }
      
      throw error;
    }
  }

  /**
   * Get credential details by ID from backend API
   */
  async getCredential(id: string): Promise<Credential> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.get<Credential>(`/credentials/${id}/`, token);
    } catch (error) {
      console.error('CredentialService: Get credential error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === 404) {
          throw new Error('Credential not found.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to get credential');
      }
      
      throw error;
    }
  }

  /**
   * List organization types from backend API
   */
  async listOrganizationTypes(): Promise<unknown[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      const response = await this.apiClient.get<unknown[] | { results?: unknown[]; data?: unknown[] }>('/organizations/types/?is_active=true', token);
      
      // Defensive handling: backend might return array directly or wrapped in an object
      if (Array.isArray(response)) {
        return response;
      } else if (response && typeof response === 'object') {
        if ('results' in response && Array.isArray(response.results)) {
          return response.results;
        } else if ('data' in response && Array.isArray(response.data)) {
          return response.data;
        } else {
          console.warn('Unexpected response format from listOrganizationTypes:', response);
          return [];
        }
      }
      
      return [];
    } catch (error) {
      console.error('CredentialService: List organization types error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to list organization types');
      }
      
      throw error;
    }
  }

  /**
   * List organizations filtered by organization type
   */
  async listOrganizations(organizationTypeId?: string): Promise<unknown[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      const path = organizationTypeId 
        ? `/organizations/?organization_type_id=${organizationTypeId}&is_active=true`
        : '/organizations/?is_active=true';
      const response = await this.apiClient.get<unknown[] | { results?: unknown[]; data?: unknown[] }>(path, token);
      
      // Defensive handling: backend might return array directly or wrapped in an object
      if (Array.isArray(response)) {
        return response;
      } else if (response && typeof response === 'object') {
        if ('results' in response && Array.isArray(response.results)) {
          return response.results;
        } else if ('data' in response && Array.isArray(response.data)) {
          return response.data;
        } else {
          console.warn('Unexpected response format from listOrganizations:', response);
          return [];
        }
      }
      
      return [];
    } catch (error) {
      console.error('CredentialService: List organizations error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to list organizations');
      }
      
      throw error;
    }
  }

  /**
   * List credential types filtered by organization type
   */
  async listCredentialTypes(organizationTypeId?: string): Promise<unknown[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      const path = organizationTypeId
        ? `/credentials/types/?organization_type_id=${organizationTypeId}`
        : '/credentials/types/';
      const response = await this.apiClient.get<unknown[] | { results?: unknown[]; data?: unknown[] }>(path, token);
      
      // Defensive handling: backend might return array directly or wrapped in an object
      if (Array.isArray(response)) {
        return response;
      } else if (response && typeof response === 'object') {
        if ('results' in response && Array.isArray(response.results)) {
          return response.results;
        } else if ('data' in response && Array.isArray(response.data)) {
          return response.data;
        } else {
          console.warn('Unexpected response format from listCredentialTypes:', response);
          return [];
        }
      }
      
      return [];
    } catch (error) {
      console.error('CredentialService: List credential types error:', error);
      
      if (error instanceof ApiError) {
        if (error.status === 401) {
          throw new Error('Authentication expired. Please login again.');
        }
        if (error.status === -1) {
          throw new Error('Network error. Please check your connection.');
        }
        throw new Error(error.body?.detail || 'Failed to list credential types');
      }
      
      throw error;
    }
  }

  // ============================================================================
  // Caching Methods for Offline Support
  // ============================================================================
  private async cacheCredentials(credentials: Credential[]): Promise<void> {
    try {
      await storageService.storeData('cached_credentials', credentials);
    } catch (error) {
      console.error('Failed to cache credentials:', error);
    }
  }

  private async getCachedCredentials(status?: CredentialStatus): Promise<Credential[]> {
    try {
      let credentials = await storageService.retrieveData<Credential[]>('cached_credentials') || [];
      
      if (status) {
        credentials = credentials.filter((c) => c.status === status);
      }
      
      return credentials;
    } catch (error) {
      console.error('Failed to get cached credentials:', error);
      return [];
    }
  }
}

export const credentialService = new CredentialService();