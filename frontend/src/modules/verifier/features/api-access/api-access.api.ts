import { baseClient } from '@/core/api/baseClient';
import { ApiKey, CreateApiKeyPayload, ApiKeyUsage } from './api-access.types';

export const apiAccessApi = {
  /**
   * Get all API keys
   * GET /api/verifier/api-keys/
   */
  getApiKeys: async (): Promise<ApiKey[]> => {
    const response = await baseClient.get<ApiKey[]>('/verifier/api-keys/');
    return response.data;
  },

  /**
   * Create new API key
   * POST /api/verifier/api-keys/
   */
  createApiKey: async (payload: CreateApiKeyPayload): Promise<ApiKey> => {
    const response = await baseClient.post<ApiKey>('/verifier/api-keys/', payload);
    return response.data;
  },

  /**
   * Revoke API key
   * DELETE /api/verifier/api-keys/{id}/
   */
  revokeApiKey: async (id: string): Promise<{ message: string }> => {
    const response = await baseClient.delete<{ message: string }>(`/verifier/api-keys/${id}/`);
    return response.data;
  },

  /**
   * Get API key usage statistics
   * GET /api/verifier/api-keys/{id}/usage/
   */
  getApiKeyUsage: async (id: string): Promise<ApiKeyUsage> => {
    const response = await baseClient.get<ApiKeyUsage>(`/verifier/api-keys/${id}/usage/`);
    return response.data;
  },

  /**
   * Regenerate API key
   * POST /api/verifier/api-keys/{id}/regenerate/
   */
  regenerateApiKey: async (id: string): Promise<ApiKey> => {
    const response = await baseClient.post<ApiKey>(`/verifier/api-keys/${id}/regenerate/`);
    return response.data;
  },
};
