import { baseClient } from '@/core/api/baseClient';
import {
  VerificationHistoryItem,
  VerifiedHolder,
  PaginatedResponse,
  HistoryFilters,
} from './history.types';

export const historyApi = {
  /**
   * List all verification results for the verifier's organizations
   * GET /api/verification/results/
   */
  getVerificationHistory: async (
    filters?: HistoryFilters
  ): Promise<any> => {
    const params: Record<string, string> = {};
    if (filters?.status) params.status = filters.status;
    if (filters?.credentialType) params.credential_type = filters.credentialType;
    if (filters?.dateFrom) params.date_from = filters.dateFrom;
    if (filters?.dateTo) params.date_to = filters.dateTo;
    if (filters?.searchTerm) params.search = filters.searchTerm;

    try {
      const response = await baseClient.get<any>(
        '/verification/results/',
        { params }
      );
      return response.data;
    } catch (error: any) {
      console.error('Get verification history error:', error);
      return [];
    }
  },

  /**
   * Get verification result by ID
   * GET /api/verification/results/{id}/
   */
  getVerificationResult: async (id: string): Promise<any> => {
    try {
      const response = await baseClient.get<any>(`/verification/results/${id}/`);
      return response.data;
    } catch (error: any) {
      console.error('Get verification result error:', error);
      throw error;
    }
  },

  /**
   * List verified holders
   * GET /api/verification/verifier/verified-holders/
   */
  getVerifiedHolders: async (params?: Record<string, string>): Promise<VerifiedHolder[]> => {
    try {
      const response = await baseClient.get<any>('/verification/verifier/verified-holders/', { params });
      return response.data.results || response.data || [];
    } catch (error: any) {
      console.error('Get verified holders error:', error);
      return [];
    }
  },

  /**
   * Get verified holder detail
   * GET /api/verification/verifier/verified-holders/{id}/
   */
  getVerifiedHolderDetail: async (id: string): Promise<VerifiedHolder> => {
    try {
      const response = await baseClient.get<VerifiedHolder>(`/verification/verifier/verified-holders/${id}/`);
      return response.data;
    } catch (error: any) {
      console.error('Get verified holder detail error:', error);
      throw error;
    }
  },

  /**
   * Get verification statistics
   * GET /api/verification/analytics/summary/
   */
  getVerificationStats: async (): Promise<{
    total: number;
    success: number;
    failure: number;
    processing: number;
  }> => {
    try {
      const response = await baseClient.get('/verification/analytics/summary/');
      return response.data;
    } catch (error: any) {
      console.error('Get verification stats error:', error);
      // Return default stats on error
      return {
        total: 0,
        success: 0,
        failure: 0,
        processing: 0,
      };
    }
  },
};
