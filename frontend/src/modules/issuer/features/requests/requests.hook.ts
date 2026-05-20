import { useState, useEffect } from 'react';
import { requestsApi } from './requests.api';
import { CredentialRequest, RequestFilters } from './requests.types';
import { toast } from 'sonner';
import { useAuth } from '@/app/providers/AuthProvider';

export function useRequests(filters?: RequestFilters) {
  const { user } = useAuth();
  const [requests, setRequests] = useState<CredentialRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Get organization ID and filter out "None" string
      const organizationId = user?.organization?.id && String(user.organization.id) !== 'None'
        ? String(user.organization.id)
        : user?.organization_id && String(user.organization_id) !== 'None'
        ? String(user.organization_id)
        : undefined;
      const data = await requestsApi.getRequests(organizationId, filters);
      setRequests(data);
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to load requests';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [user?.organization_id, filters?.status]);

  const approveRequest = async (id: string) => {
    try {
      await requestsApi.approveRequest(id);
      toast.success('Request approved successfully');
      await loadRequests();
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail || error.message || 'Failed to approve request';
      toast.error(errorMessage);
      throw error;
    }
  };

  const rejectRequest = async (id: string, reason: string) => {
    try {
      await requestsApi.rejectRequest(id, reason);
      toast.success('Request rejected');
      await loadRequests();
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail || error.message || 'Failed to reject request';
      toast.error(errorMessage);
      throw error;
    }
  };

  return {
    requests,
    isLoading,
    error,
    reload: loadRequests,
    approveRequest,
    rejectRequest,
  };
}

export function useRequestDetail(id: string | null) {
  const [request, setRequest] = useState<CredentialRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!id) {
      setRequest(null);
      return;
    }

    const loadRequest = async () => {
      setIsLoading(true);
      try {
        const data = await requestsApi.getRequest(id);
        setRequest(data);
      } catch (error: any) {
        toast.error('Failed to load request details');
      } finally {
        setIsLoading(false);
      }
    };

    loadRequest();
  }, [id]);

  return {
    request,
    isLoading,
  };
}
