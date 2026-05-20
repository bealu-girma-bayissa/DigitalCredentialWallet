/**
 * Dashboard Hooks
 */

import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from './dashboard.api';

const DASHBOARD_QUERY_KEY = ['holder', 'dashboard'];

export function useDashboardStats() {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'stats'],
    queryFn: () => dashboardApi.getStats(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useRecentActivity(limit: number = 10) {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'activity', limit],
    queryFn: () => dashboardApi.getRecentActivity(limit),
    staleTime: 3 * 60 * 1000,
  });
}

export function useCredentialSummary() {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'credentials', 'summary'],
    queryFn: () => dashboardApi.getCredentialSummary(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useVerificationSummary() {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'verifications', 'summary'],
    queryFn: () => dashboardApi.getVerificationSummary(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useExpiringCredentials(daysAhead: number = 30) {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'credentials', 'expiring', daysAhead],
    queryFn: () => dashboardApi.getExpiringCredentials(daysAhead),
    staleTime: 10 * 60 * 1000,
  });
}

export function useTrustedVerifiers() {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'verifiers', 'trusted'],
    queryFn: () => dashboardApi.getTrustedVerifiers(),
    staleTime: 15 * 60 * 1000,
  });
}

export function useTrustedIssuers() {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'issuers', 'trusted'],
    queryFn: () => dashboardApi.getTrustedIssuers(),
    staleTime: 15 * 60 * 1000,
  });
}

export function useDashboardOverview() {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'overview'],
    queryFn: () => dashboardApi.getOverview(),
    staleTime: 5 * 60 * 1000,
  });
}
