import { useState, useEffect } from 'react';
import { bulkApi } from './bulk.api';
import {
  BulkVerificationRequest,
  BulkVerificationResult,
  CreateBulkVerificationPayload,
} from './bulk.types';
import { toast } from 'sonner';

export function useBulkVerification() {
  const [requests, setRequests] = useState<BulkVerificationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  const loadRequests = async () => {
    setIsLoading(true);
    try {
      const data = await bulkApi.getBulkRequests();
      setRequests(data);
    } catch (error: any) {
      toast.error('Failed to load bulk verification requests');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const createBulkVerification = async (payload: CreateBulkVerificationPayload) => {
    setIsCreating(true);
    try {
      const newRequest = await bulkApi.createBulkVerification(payload);
      toast.success('Bulk verification started');
      await loadRequests();
      return newRequest;
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail || error.message || 'Failed to create bulk verification';
      toast.error(errorMessage);
      throw error;
    } finally {
      setIsCreating(false);
    }
  };

  const cancelBulkVerification = async (id: string) => {
    try {
      await bulkApi.cancelBulkVerification(id);
      toast.success('Bulk verification cancelled');
      await loadRequests();
    } catch (error: any) {
      toast.error('Failed to cancel bulk verification');
      throw error;
    }
  };

  return {
    requests,
    isLoading,
    isCreating,
    reload: loadRequests,
    createBulkVerification,
    cancelBulkVerification,
  };
}

export function useBulkVerificationDetail(id: string | null) {
  const [request, setRequest] = useState<BulkVerificationRequest | null>(null);
  const [results, setResults] = useState<BulkVerificationResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadDetail = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const [requestData, resultsData] = await Promise.all([
        bulkApi.getBulkRequest(id),
        bulkApi.getBulkResults(id),
      ]);
      setRequest(requestData);
      setResults(resultsData);
    } catch (error: any) {
      toast.error('Failed to load bulk verification details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadDetail();
    }
  }, [id]);

  return {
    request,
    results,
    isLoading,
    reload: loadDetail,
  };
}
