import { baseClient } from '@/core/api/baseClient';
import { DashboardStats, VerificationTrend } from './dashboard.types';

export const dashboardApi = {
  /**
   * Get dashboard statistics
   * GET /api/verification/analytics/summary/
   */
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await baseClient.get<DashboardStats>('/verification/analytics/summary/');
    return response.data;
  },

  /**
   * Get verification trends
   * GET /api/verification/analytics/trends/
   */
  getVerificationTrends: async (days: number = 30): Promise<VerificationTrend[]> => {
    const response = await baseClient.get<VerificationTrend[]>(
      `/verification/analytics/trends/?days=${days}`
    );
    return response.data;
  },
};
