/**
 * Holder Module - Public API
 * 
 * This module exports all public components, hooks, services, and types
 * for the Holder portal functionality.
 */

// Dashboard Feature
export {
  dashboardApi,
  useDashboardStats,
  useRecentActivity,
  useCredentialSummary,
  useVerificationSummary,
  useExpiringCredentials,
  useTrustedVerifiers,
  useTrustedIssuers,
  useDashboardOverview,
} from './features/dashboard';
export type { DashboardStats, RecentActivity, CredentialSummary, VerificationSummary, ExpiringCredential, TrustedEntity } from './features/dashboard';

// Credentials Feature
export {
  credentialsApi,
  useCredentials,
  useCredentialById,
  useCredentialDetail,
  useActiveCredentials,
  useExpiredCredentials,
  useCredentialStats,
  useDeleteCredential,
  useArchiveCredential,
  useRestoreCredential,
  useListHolderCredentials,
  useHolderCredential,
} from './features/credentials';
export type { Credential, CredentialStatus, CredentialFilter, CredentialDetail } from './features/credentials';

// Credential Requests Feature
export {
  credentialRequestsApi,
  useListRequestHistory,
  useGetCredentialRequest,
  useCreateCredentialRequest,
  useCreateDynamicCredentialRequest,
  useRequestCatalog,
  useOrganizationTypes,
  useOrganizationsByType,
  useCredentialTypesByOrgType,
  useCredentialTypesByOrganization,
} from './features/credential-requests';
export type {
  CredentialRequestPayload,
  CredentialRequestResponse,
  CredentialRequestHistory,
  CredentialRequestDetail,
  RequestCatalogResponse,
} from './features/credential-requests';

// Hooks
export { useRequestManager } from './hooks';

// Shares Feature
export {
  sharesApi,
  useShares,
  useCredentialShares,
  useVerifierShares,
  useActiveShares,
  useExpiredShares,
  useShareStats,
  useShareCredential,
  useRevokeShare,
  useRevokeCredentialShares,
  useRevokeVerifierShares,
} from './features/shares';
export type { ShareCredentialRequest, CredentialShare, ShareStats } from './features/shares';

// Verifications Feature
export {
  verificationsApi,
  useVerificationRequests,
  usePendingVerificationRequests,
  useVerificationHistory,
  useCredentialVerificationHistory,
  useVerifierVerificationHistory,
  useRecentVerifications,
  useVerificationStats,
  useApproveVerificationRequest,
  useRejectVerificationRequest,
} from './features/verifications';
export type { VerificationRequest, VerificationHistory, VerificationStats } from './features/verifications';

// Settings Feature
export {
  settingsApi,
  useHolderProfile,
  useUpdateProfile,
  useHolderSettings,
  useUpdateSettings,
  useUpdateNotificationPreferences,
  useUpdatePrivacySettings,
  useEnableAutoShare,
  useDisableAutoShare,
  useDeleteAccount,
  useExportData,
} from './features/settings';
export type { HolderProfile, HolderSettings, NotificationPreferences, PrivacySettings } from './features/settings';
