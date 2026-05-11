/**
 * Admin Dashboard Hooks
 * Following the pattern from credentials.hook.ts
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminDashboardApi } from './dashboard.api';
import type {
  DashboardStats,
  IssuerApplication,
  CredentialOverview,
  VerificationLog,
  AdminUser,
  PaginatedResponse
} from './dashboard.types';

const ADMIN_QUERY_KEY = ['admin'];
const DASHBOARD_QUERY_KEY = [...ADMIN_QUERY_KEY, 'dashboard'];
const ISSUERS_QUERY_KEY = [...ADMIN_QUERY_KEY, 'issuers'];
const CREDENTIALS_QUERY_KEY = [...ADMIN_QUERY_KEY, 'credentials'];
const VERIFICATIONS_QUERY_KEY = [...ADMIN_QUERY_KEY, 'verifications'];
const USERS_QUERY_KEY = [...ADMIN_QUERY_KEY, 'users'];

// Dashboard Stats
export function useDashboardStats() {
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'stats'],
    queryFn: () => adminDashboardApi.getDashboardStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
  });
}

// Issuer Management
export function usePendingIssuers(page = 1) {
  return useQuery({
    queryKey: [...ISSUERS_QUERY_KEY, 'pending', page],
    queryFn: () => adminDashboardApi.getPendingIssuers(page),
    staleTime: 5 * 60 * 1000,
  });
}

export function useApprovedIssuers(page = 1) {
  return useQuery({
    queryKey: [...ISSUERS_QUERY_KEY, 'approved', page],
    queryFn: () => adminDashboardApi.getApprovedIssuers(page),
    staleTime: 5 * 60 * 1000,
  });
}

export function useRevokedIssuers(page = 1) {
  return useQuery({
    queryKey: [...ISSUERS_QUERY_KEY, 'revoked', page],
    queryFn: () => adminDashboardApi.getRevokedIssuers(page),
    staleTime: 5 * 60 * 1000,
  });
}

export function useIssuerDetail(issuerId: string) {
  return useQuery({
    queryKey: [...ISSUERS_QUERY_KEY, 'detail', issuerId],
    queryFn: () => adminDashboardApi.getIssuerDetail(issuerId),
    staleTime: 5 * 60 * 1000,
    enabled: !!issuerId,
  });
}

export function useApproveIssuer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ issuerId, notes }: { issuerId: string; notes: string }) =>
      adminDashboardApi.approveIssuer(issuerId, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ISSUERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useRevokeIssuer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ issuerId, reason }: { issuerId: string; reason: string }) =>
      adminDashboardApi.revokeIssuer(issuerId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ISSUERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

// Credential Management
export function useCredentials(
  status?: string,
  issuerId?: string,
  dateFrom?: string,
  dateTo?: string,
  page = 1
) {
  return useQuery({
    queryKey: [...CREDENTIALS_QUERY_KEY, 'list', status, issuerId, dateFrom, dateTo, page],
    queryFn: () => adminDashboardApi.getCredentials(status, issuerId, dateFrom, dateTo, page),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCredentialStats() {
  return useQuery({
    queryKey: [...CREDENTIALS_QUERY_KEY, 'stats'],
    queryFn: () => adminDashboardApi.getCredentialStats(),
    staleTime: 10 * 60 * 1000,
  });
}

// Verification Logs
export function useVerificationLogs(
  dateFrom?: string,
  dateTo?: string,
  verifierId?: string,
  page = 1
) {
  return useQuery({
    queryKey: [...VERIFICATIONS_QUERY_KEY, 'list', dateFrom, dateTo, verifierId, page],
    queryFn: () => adminDashboardApi.getVerificationLogs(dateFrom, dateTo, verifierId, page),
    staleTime: 5 * 60 * 1000,
  });
}

export function useVerificationStats() {
  return useQuery({
    queryKey: [...VERIFICATIONS_QUERY_KEY, 'stats'],
    queryFn: () => adminDashboardApi.getVerificationStats(),
    staleTime: 10 * 60 * 1000,
  });
}

// User Management
export function useUsers(role?: string, isActive?: boolean, page = 1) {
  return useQuery({
    queryKey: [...USERS_QUERY_KEY, 'list', role, isActive, page],
    queryFn: () => adminDashboardApi.getUsers(role, isActive, page),
    staleTime: 5 * 60 * 1000,
  });
}

export function useSuspendUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) =>
      adminDashboardApi.suspendUser(userId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useReactivateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => adminDashboardApi.reactivateUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: DASHBOARD_QUERY_KEY });
    },
  });
}

export function useUserStats() {
  return useQuery({
    queryKey: [...USERS_QUERY_KEY, 'stats'],
    queryFn: () => adminDashboardApi.getUserStats(),
    staleTime: 10 * 60 * 1000,
  });
}
