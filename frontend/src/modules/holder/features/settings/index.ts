/**
 * Settings Feature Exports
 */

export { settingsApi } from './settings.api';
export {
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
} from './settings.hook';
export type {
  HolderProfile,
  HolderSettings,
  NotificationPreferences,
  PrivacySettings,
  IdentityInfo,
  WalletInfo,
} from './settings.types';
