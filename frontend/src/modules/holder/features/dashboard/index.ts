/**
 * Dashboard Feature Exports
 */

export { dashboardApi } from './dashboard.api';
export {
  useDashboardStats,
  useRecentActivity,
  useCredentialSummary,
  useVerificationSummary,
  useExpiringCredentials,
  useTrustedVerifiers,
  useTrustedIssuers,
  useDashboardOverview,
} from './dashboard.hook';
export type {
  DashboardStats,
  RecentActivity,
  CredentialSummary,
  VerificationSummary,
  ExpiringCredential,
  TrustedEntity,
} from './dashboard.types';
