/**
 * Verification Analytics API Service
 */
import { baseClient } from '@/core/api';
import { VerificationSummary, VerificationTrend, AnalyticsFilters } from './analytics.types';

class AnalyticsApi {
  async getSummary(filters?: AnalyticsFilters): Promise<VerificationSummary> {
    const params: any = {};
    if (filters?.dateFrom) params.date_from = filters.dateFrom;
    if (filters?.dateTo) params.date_to = filters.dateTo;
    if (filters?.credentialTypeId) params.credential_type_id = filters.credentialTypeId;
    if (filters?.verifierId) params.verifier_id = filters.verifierId;

    const response = await baseClient.get<VerificationSummary>('/verification/analytics/summary/', { params });
    return response.data;
  }

  async getTrends(filters?: AnalyticsFilters): Promise<VerificationTrend[]> {
    const params: any = {};
    if (filters?.dateFrom) params.date_from = filters.dateFrom;
    if (filters?.dateTo) params.date_to = filters.dateTo;
    if (filters?.credentialTypeId) params.credential_type_id = filters.credentialTypeId;

    const response = await baseClient.get<{ trends: VerificationTrend[] } | VerificationTrend[]>('/verification/analytics/trends/', { params });
    return Array.isArray(response.data) ? response.data : (response.data.trends || []);
  }

  async exportAnalytics(filters?: AnalyticsFilters, format: 'pdf' | 'csv' = 'pdf'): Promise<Blob> {
    const params: any = { format };
    if (filters?.dateFrom) params.date_from = filters.dateFrom;
    if (filters?.dateTo) params.date_to = filters.dateTo;

    const response = await baseClient.get('/verification/analytics/export/', {
      params,
      responseType: 'blob',
    });
    return response.data;
  }
}

export const analyticsApi = new AnalyticsApi();
