import { useState, useEffect } from 'react';
import { credentialsApi } from './credentials.api';
import { Credential, CredentialFilters } from './credentials.types';
import { toast } from 'sonner';

export function useCredentials(organizationId?: string, filters?: CredentialFilters) {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCredentials = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await credentialsApi.getCredentials(organizationId, filters?.status);
      setCredentials(data);
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to load credentials';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCredentials();
  }, [organizationId, filters?.status]);

  const revokeCredential = async (id: string, reason: string, revocationCode: string) => {
    try {
      await credentialsApi.revokeCredential(id, reason, revocationCode);
      toast.success('Credential revoked successfully');
      await loadCredentials();
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || error.message || 'Failed to revoke credential';
      toast.error(errorMessage);
      throw error;
    }
  };

  return {
    credentials,
    isLoading,
    error,
    reload: loadCredentials,
    revokeCredential,
  };
}

export function useCredentialDetail(id: string | null) {
  const [credential, setCredential] = useState<Credential | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!id) {
      setCredential(null);
      return;
    }

    const loadCredential = async () => {
      setIsLoading(true);
      try {
        const data = await credentialsApi.getCredential(id);
        setCredential(data);
      } catch (error: any) {
        toast.error('Failed to load credential details');
      } finally {
        setIsLoading(false);
      }
    };

    loadCredential();
  }, [id]);

  return {
    credential,
    isLoading,
  };
}
