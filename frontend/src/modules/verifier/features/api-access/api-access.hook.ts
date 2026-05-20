import { useState, useEffect } from 'react';
import { apiAccessApi } from './api-access.api';
import { ApiKey, CreateApiKeyPayload } from './api-access.types';
import { toast } from 'sonner';

export function useApiKeys() {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  const loadApiKeys = async () => {
    setIsLoading(true);
    try {
      const data = await apiAccessApi.getApiKeys();
      setApiKeys(data);
    } catch (error: any) {
      toast.error('Failed to load API keys');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadApiKeys();
  }, []);

  const createApiKey = async (payload: CreateApiKeyPayload) => {
    setIsCreating(true);
    try {
      const newKey = await apiAccessApi.createApiKey(payload);
      toast.success('API key created successfully');
      await loadApiKeys();
      return newKey;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail || error.message || 'Failed to create API key';
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsCreating(false);
    }
  };

  const revokeApiKey = async (id: string) => {
    try {
      await apiAccessApi.revokeApiKey(id);
      toast.success('API key revoked');
      await loadApiKeys();
    } catch (error: any) {
      toast.error('Failed to revoke API key');
      throw error;
    }
  };

  const regenerateApiKey = async (id: string) => {
    try {
      const newKey = await apiAccessApi.regenerateApiKey(id);
      toast.success('API key regenerated');
      await loadApiKeys();
      return newKey;
    } catch (error: any) {
      toast.error('Failed to regenerate API key');
      throw error;
    }
  };

  return {
    apiKeys,
    isLoading,
    isCreating,
    reload: loadApiKeys,
    createApiKey,
    revokeApiKey,
    regenerateApiKey,
  };
}
