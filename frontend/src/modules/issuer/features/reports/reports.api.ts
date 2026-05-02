import { baseClient } from '@/core/api/baseClient';
import { ReportData, ReportFilters } from './reports.types';

export const reportsApi = {
  /**
   * Get report data
   * GET /api/issuer/reports/
   */
  getReportData: async (filters?: ReportFilters): Promise<ReportData> => {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('start_date', filters.startDate);
    if (filters?.endDate) params.append('end_date', filters.endDate);
    if (filters?.credentialType) params.append('credential_type', filters.credentialType);
    if (filters?.status) params.append('status', filters.status);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    
    const response = await baseClient.get<ReportData>(`/issuer/reports/${query}`);
    return response.data;
  },

  /**
   * Export report as CSV
   * GET /api/issuer/reports/export/
   */
  exportReport: async (filters?: ReportFilters): Promise<Blob> => {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('start_date', filters.startDate);
    if (filters?.endDate) params.append('end_date', filters.endDate);
    if (filters?.credentialType) params.append('credential_type', filters.credentialType);
    
    const query = params.toString() ? `?${params.toString()}` : '';
    
    const response = await baseClient.get(`/issuer/reports/export/${query}`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
