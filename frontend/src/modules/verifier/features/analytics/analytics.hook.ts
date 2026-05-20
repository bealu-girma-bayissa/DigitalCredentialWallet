/**
 * Verification Analytics React Query Hooks
 */
import { useQuery, useMutation } from '@tanstack/react-query';
import { analyticsApi } from './analytics.api';
import { AnalyticsFilters } from './analytics.types';
import { toast } from 'sonner';

const QUERY_KEYS = {
  summary: ['verifier', 'analytics', 'summary'] as const,
  trends: ['verifier', 'analytics', 'trends'] as const,
};

export function useVerificationAnalyticsSummary(filters?: AnalyticsFilters) {
  return useQuery({
    queryKey: [...QUERY_KEYS.summary, filters],
    queryFn: () => analyticsApi.getSummary(filters),
    staleTime: 60_000,
    refetchInterval: 120_000,
  });
}

export function useVerificationAnalyticsTrends(filters?: AnalyticsFilters) {
  return useQuery({
    queryKey: [...QUERY_KEYS.trends, filters],
    queryFn: () => analyticsApi.getTrends(filters),
    staleTime: 60_000,
    refetchInterval: 120_000,
  });
}

export function useExportAnalytics() {
  return useMutation({
    mutationFn: ({ filters, format }: { filters?: AnalyticsFilters; format: 'pdf' | 'csv' }) =>
      analyticsApi.exportAnalytics(filters, format),
    onSuccess: (blob, { format }) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `verification-analytics-${Date.now()}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Analytics exported successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to export analytics');
    },
  });
}