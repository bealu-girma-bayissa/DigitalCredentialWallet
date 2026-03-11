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
      const credentials = await this.apiClient.get<Credential[]>(path, token);
      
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
   * List available credential types from backend API
   */
  async listCredentialTypes(): Promise<unknown[]> {
    try {
      const token = await authService.getToken();
      if (!token) {
        throw new Error('Not authenticated. Please login first.');
      }

      return await this.apiClient.get<unknown[]>('/credentials/types/', token);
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

  // ============================================================================
  // Legacy Local Storage Methods (Backward Compatibility)
  // ============================================================================

  async addCredential(credential: VerifiableCredential): Promise<StoredCredential> {
    const storedCredential: StoredCredential = {
      id: credential.id || `urn:uuid:${Date.now()}`,
      rawCredential: credential,
      addedAt: Date.now(),
      lastAccessed: Date.now(),
      isFavorite: false,
      tags: this.extractTags(credential),
      status: this.checkStatus(credential),
    };

    const credentials = await this.getAllCredentials();
    credentials.push(storedCredential);
    await storageService.storeData(this.CREDENTIALS_KEY, credentials);

    // Add to activity
    await this.addActivity({
      id: `activity-${Date.now()}`,
      title: `${credential.type} Added`,
      subtitle: this.getCredentialTitle(credential),
      timestamp: 'Just now',
      icon: 'add-circle',
      iconColor: '#007AFF',
      credentialId: storedCredential.id,
    });

    return storedCredential;
  }

  async getAllCredentials(): Promise<StoredCredential[]> {
    const credentials = await storageService.retrieveData<StoredCredential[]>(this.CREDENTIALS_KEY);
    return credentials || [];
  }

  async getCredentialById(id: string): Promise<StoredCredential | null> {
    const credentials = await this.getAllCredentials();
    const credential = credentials.find(c => c.id === id);
    if (credential) {
      credential.lastAccessed = Date.now();
      await this.updateCredential(credential);
    }
    return credential || null;
  }

  async deleteCredential(id: string): Promise<void> {
    const credentials = await this.getAllCredentials();
    const filtered = credentials.filter(c => c.id !== id);
    await storageService.storeData(this.CREDENTIALS_KEY, filtered);
  }

  async toggleFavorite(id: string): Promise<StoredCredential | null> {
    const credentials = await this.getAllCredentials();
    const index = credentials.findIndex(c => c.id === id);
    
    if (index !== -1) {
      credentials[index].isFavorite = !credentials[index].isFavorite;
      await storageService.storeData(this.CREDENTIALS_KEY, credentials);
      return credentials[index];
    }
    return null;
  }

  async updateCredential(credential: StoredCredential): Promise<void> {
    const credentials = await this.getAllCredentials();
    const index = credentials.findIndex(c => c.id === credential.id);
    if (index !== -1) {
      credentials[index] = credential;
      await storageService.storeData(this.CREDENTIALS_KEY, credentials);
    }
  }

  async getAllActivities(): Promise<ActivityItem[]> {
    const activities = await storageService.retrieveData<ActivityItem[]>(this.ACTIVITY_KEY);
    return activities || this.getDefaultActivities();
  }

  async addActivity(activity: ActivityItem): Promise<void> {
    const activities = await this.getAllActivities();
    activities.unshift(activity);
    await storageService.storeData(this.ACTIVITY_KEY, activities.slice(0, 20));
  }

  private extractTags(credential: VerifiableCredential): string[] {
    const tags: string[] = [];
    if (Array.isArray(credential.type)) {
      tags.push(...credential.type.map(t => t.toString()));
    } else {
      tags.push(credential.type.toString());
    }
    return [...new Set(tags)];
  }

  private checkStatus(credential: VerifiableCredential): 'verified' | 'pending' | 'expired' {
    if (!credential.expirationDate) return 'verified';
    if (new Date(credential.expirationDate) < new Date()) return 'expired';
    return 'verified';
  }

  private getCredentialTitle(credential: VerifiableCredential): string {
    const subject = credential.credentialSubject;
    if (subject['name']) return subject['name'] as string;
    if (subject['firstName']) return `${subject['firstName']} ${subject['lastName'] || ''}`;
    return Array.isArray(credential.type) ? credential.type[0] : credential.type;
  }

  private getDefaultActivities(): ActivityItem[] {
    return [
      {
        id: '1',
        title: 'Passport Verified',
        subtitle: 'International Passport',
        timestamp: '2 days ago',
        icon: 'checkmark-circle',
        iconColor: '#34C759',
      },
      {
        id: '2',
        title: 'License Added',
        subtitle: 'Driver License',
        timestamp: '5 days ago',
        icon: 'add-circle',
        iconColor: '#007AFF',
      },
    ];
  }
}

export const credentialService = new CredentialService();