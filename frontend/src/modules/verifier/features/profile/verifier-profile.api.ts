import { apiClient } from '@/services/api';

export interface VerifierProfile {
  id: string;
  organization_name: string;
  verifier_type: string;
  purpose: string;
  contact_email: string;
  contact_phone?: string;
  total_verifications: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface VerifierApiKey {
  id: string;
  name: string;
  key: string;
  is_active: boolean;
  created_at: string;
  last_used_at?: string;
}

class VerifierProfileApi {
  async getProfile(): Promise<VerifierProfile> {
    const response = await apiClient.get('/verifier/profile/');
    return response.data;
  }

  async updateProfile(data: Partial<VerifierProfile>): Promise<VerifierProfile> {
    const response = await apiClient.patch('/verifier/profile/', data);
    return response.data;
  }

  async createApiKey(name: string): Promise<VerifierApiKey> {
    const response = await apiClient.post('/verifier/api-keys/', { name });
    return response.data;
  }

  async getApiKeys(): Promise<{ results: VerifierApiKey[] }> {
    const response = await apiClient.get('/verifier/api-keys/');
    return response.data;
  }

  async revokeApiKey(keyId: string): Promise<void> {
    await apiClient.delete(`/verifier/api-keys/${keyId}/`);
  }
}

export const verifierProfileApi = new VerifierProfileApi();
