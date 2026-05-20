/**
 * Admin Dashboard Hooks
 * Following the pattern from credentials.hook.ts
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminDashboardApi } from './dashboard.api';
import { useAuth } from '@/app/providers/AuthProvider';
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
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: [...DASHBOARD_QUERY_KEY, 'stats'],
    queryFn: () => adminDashboardApi.getDashboardStats(),
    enabled: isAuthenticated,
    staleTime: 0, // Ensure fresh data on login
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
  });
}

// Issuer Management
export function usePendingIssuers(page = 1) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: [...ISSUERS_QUERY_KEY, 'pending', page],
    queryFn: () => adminDashboardApi.getPendingIssuers(page),
    enabled: isAuthenticated,
    staleTime: 0,
  });
}

export function useApprovedIssuers(page = 1) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: [...ISSUERS_QUERY_KEY, 'approved', page],
    queryFn: () => adminDashboardApi.getApprovedIssuers(page),
    enabled: isAuthenticated,
    staleTime: 0,
  });
}

export function useRevokedIssuers(page = 1) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: [...ISSUERS_QUERY_KEY, 'revoked', page],
    queryFn: () => adminDashboardApi.getRevokedIssuers(page),
    enabled: isAuthenticated,
    staleTime: 0,
  });
}

export function useIssuerDetail(issuerId: string) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: [...ISSUERS_QUERY_KEY, 'detail', issuerId],
    queryFn: () => adminDashboardApi.getIssuerDetail(issuerId),
    staleTime: 0,
    enabled: isAuthenticated && !!issuerId,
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
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: [...CREDENTIALS_QUERY_KEY, 'list', status, issuerId, dateFrom, dateTo, page],
    queryFn: () => adminDashboardApi.getCredentials(status, issuerId, dateFrom, dateTo, page),
    enabled: isAuthenticated,
    staleTime: 0,
  });
}

export function useCredentialStats() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: [...CREDENTIALS_QUERY_KEY, 'stats'],
    queryFn: () => adminDashboardApi.getCredentialStats(),
    enabled: isAuthenticated,
    staleTime: 0,
  });
}

// Verification Logs
export function useVerificationLogs(
  dateFrom?: string,
  dateTo?: string,
  verifierId?: string,
  page = 1
) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: [...VERIFICATIONS_QUERY_KEY, 'list', dateFrom, dateTo, verifierId, page],
    queryFn: () => adminDashboardApi.getVerificationLogs(dateFrom, dateTo, verifierId, page),
    enabled: isAuthenticated,
    staleTime: 0,
  });
}

export function useVerificationStats() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: [...VERIFICATIONS_QUERY_KEY, 'stats'],
    queryFn: () => adminDashboardApi.getVerificationStats(),
    enabled: isAuthenticated,
    staleTime: 0,
  });
}

// User Management
export function useUsers(role?: string, isActive?: boolean, page = 1) {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: [...USERS_QUERY_KEY, 'list', role, isActive, page],
    queryFn: () => adminDashboardApi.getUsers(role, isActive, page),
    enabled: isAuthenticated,
    staleTime: 0,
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
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: [...USERS_QUERY_KEY, 'stats'],
    queryFn: () => adminDashboardApi.getUserStats(),
    enabled: isAuthenticated,
    staleTime: 0,
  });
}
