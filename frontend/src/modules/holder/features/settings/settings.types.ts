/**
 * Settings Feature Types
 */

export interface IdentityInfo {
  id: string;
  fayda_sub: string;
  full_name: string;
  dob: string;
  gender: string;
  address: string;
  photo: string;
  ekyc_timestamp: string;
  created_at: string;
  updated_at: string;
}

export interface WalletInfo {
  id: string;
  name: string;
  device_id: string;
  created_at: string;
}

export interface HolderProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
  // National ID Information
  national_id?: string;
  phone_number?: string;
  national_id_verified?: boolean;
  // Identity Information
  identity?: IdentityInfo;
  // Wallet Information
  wallet?: WalletInfo;
  // DID
  did?: string;
  // Account Information
  username?: string;
  role?: string;
  last_sync_at?: string;
}

export interface HolderSettings {
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  privacyLevel: 'public' | 'private' | 'restricted';
  autoShareEnabled: boolean;
}

export interface NotificationPreferences {
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
}

export interface PrivacySettings {
  privacyLevel: 'public' | 'private' | 'restricted';
  autoShareEnabled: boolean;
}
