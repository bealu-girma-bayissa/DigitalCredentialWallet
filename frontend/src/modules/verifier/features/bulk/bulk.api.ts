import { baseClient } from '@/core/api/baseClient';
import { authStore } from '@/core/auth/authStore';
import {
  BulkVerificationRequest,
  BulkVerificationResult,
  CreateBulkVerificationPayload,
} from './bulk.types';

export const bulkApi = {
  /**
   * Create bulk verification request
   * POST /api/verifications/bulk/
   */
  createBulkVerification: async (
    payload: CreateBulkVerificationPayload
  ): Promise<BulkVerificationRequest> => {
    const user = authStore.getUser();
    const verifier_org_id = user?.organization?.id || user?.organization_id;
    
    if (!verifier_org_id) {
       throw new Error("User organization not found.");
    }

    const response = await baseClient.post(
      '/verification/bulk/',
      {
        verifier_org_id,
        presentation_ids: payload.presentation_ids
      }
    );
    const data = response.data;
    
    const requestRecord: BulkVerificationRequest = {
      id: data.job_id,
      name: payload.name,
      description: payload.description,
      presentation_ids: payload.presentation_ids,
      status: 'completed',
      total_count: data.total,
      processed_count: data.total,
      success_count: data.success,
      failure_count: data.failure,
      created_at: new Date().toISOString(),
      completed_at: new Date().toISOString(),
    };
    
    const historyStr = localStorage.getItem('bulk_verification_history');
    const history = historyStr ? JSON.parse(historyStr) : [];
    history.unshift(requestRecord);
    localStorage.setItem('bulk_verification_history', JSON.stringify(history));

    return requestRecord;
  },

  /**
   * Get bulk verification requests (mocked via localStorage since backend doesn't store history)
   * GET /api/verifications/bulk/
   */
  getBulkRequests: async (): Promise<BulkVerificationRequest[]> => {
    const historical = localStorage.getItem('bulk_verification_history');
    if (historical) {
      return JSON.parse(historical);
    }
    return [];
  },

  /**
   * Get bulk verification request by ID
   * GET /api/verifications/bulk/{id}/
   */
  getBulkRequest: async (id: string): Promise<BulkVerificationRequest> => {
    const historyStr = localStorage.getItem('bulk_verification_history');
    if (historyStr) {
      const history = JSON.parse(historyStr);
      const found = history.find((h: any) => h.id === id);
      if (found) return found;
    }
    const response = await baseClient.get(`/verification/bulk/${id}/`);
    return response.data;
  },

  /**
   * Get bulk verification results
   * GET /api/verifications/bulk/{id}/results/
   */
  getBulkResults: async (id: string): Promise<BulkVerificationResult[]> => {
    const response = await baseClient.get<any[]>(
      `/verification/bulk/${id}/results/`
    );
    return response.data.map(item => ({
      presentation_id: item.presentation?.id || item.presentation_id || 'unknown',
      status: item.status === 'success' ? 'success' : 'failure',
      verification_result_id: item.id,
      error_message: item.error_message || item.error,
      verified_claims: item.verified_claims,
    }));
  },

  /**
   * Cancel bulk verification
   * POST /api/verifications/bulk/{id}/
   */
  cancelBulkVerification: async (id: string): Promise<{ message: string }> => {
    // The backend doesn't support cancelling since it's synchronous.
    // Instead, we just remove it from the local storage history.
    const historyStr = localStorage.getItem('bulk_verification_history');
    if (historyStr) {
      let history = JSON.parse(historyStr);
      history = history.filter((h: any) => h.id !== id);
      localStorage.setItem('bulk_verification_history', JSON.stringify(history));
    }
    return { message: 'Removed from history.' };
  },
};
