/**
 * Admin Dashboard Module Exports
 */

export { adminDashboardApi } from './dashboard.api';
export {
  useDashboardStats,
  usePendingIssuers,
  useApprovedIssuers,
  useRevokedIssuers,
  useIssuerDetail,
  useApproveIssuer,
  useRevokeIssuer,
  useCredentials,
  useCredentialStats,
  useVerificationLogs,
  useVerificationStats,
  useUsers as useDashboardUsers,
  useSuspendUser,
  useReactivateUser,
  useUserStats
} from './dashboard.hook';
export type { DashboardStats, IssuerApplication, CredentialOverview, VerificationLog, AdminUser, PaginatedResponse } from './dashboard.types';
