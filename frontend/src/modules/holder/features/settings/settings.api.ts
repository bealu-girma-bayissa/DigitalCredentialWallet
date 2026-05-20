/**
 * Settings API Service
 * 
 * Integrated with Mobile API Documentation
 * Endpoints: GET /api/users/profile/, POST /api/sync/
 */

import { baseClient } from '@/core/api';
import type {
  HolderProfile,
  HolderSettings,
  NotificationPreferences,
  PrivacySettings,
} from './settings.types';

const API_BASE = '/api';

export const settingsApi = {
  /**
   * Get profile
   * Endpoint: GET /users/profile/
   */
  async getProfile(): Promise<HolderProfile> {
    try {
      const response = await baseClient.get(`/users/profile/`);
      const profile = response.data;

      return {
        id: profile.id,
        name: profile.identity?.full_name || profile.username,
        email: profile.username,
        avatar: profile.identity?.photo,
        createdAt: profile.created_at,
        updatedAt: profile.created_at,
        // National ID Information
        national_id: profile.national_id,
        phone_number: profile.phone_number,
        national_id_verified: profile.national_id_verified,
        // Identity Information
        identity: profile.identity ? {
          id: profile.identity.id,
          fayda_sub: profile.identity.fayda_sub,
          full_name: profile.identity.full_name,
          dob: profile.identity.dob,
          gender: profile.identity.gender,
          address: profile.identity.address,
          photo: profile.identity.photo,
          ekyc_timestamp: profile.identity.ekyc_timestamp,
          created_at: profile.identity.created_at,
          updated_at: profile.identity.updated_at,
        } : undefined,
        // Wallet Information
        wallet: profile.wallet ? {
          id: profile.wallet.id,
          name: profile.wallet.name,
          device_id: profile.wallet.device_id,
          created_at: profile.wallet.created_at,
        } : undefined,
        // DID
        did: profile.did,
        // Account Information
        username: profile.username,
        role: profile.role,
        last_sync_at: profile.last_sync_at,
      };
    } catch (error) {
      console.error('Failed to get profile:', error);
      throw error;
    }
  },

  /**
   * Update profile via sync
   * Uses offline queue + sync pattern
   */
  async updateProfile(profile: Partial<HolderProfile>): Promise<HolderProfile> {
    try {
      const offlineAction = {
        type: 'profile_update',
        data: profile,
        timestamp: new Date().toISOString(),
      };

      await this.queueOfflineAction(offlineAction);
      await this.syncOfflineActions();

      return await this.getProfile();
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  },

  /**
   * Get settings (from local storage)
   */
  async getSettings(): Promise<HolderSettings> {
    try {
      // In a real implementation, this would retrieve from local storage
      return {
        emailNotifications: true,
        pushNotifications: true,
        notificationsEnabled: true,
        privacyLevel: 'private',
        autoShareEnabled: false,
      };
    } catch (error) {
      console.error('Failed to get settings:', error);
      throw error;
    }
  },

  /**
   * Update settings via sync
   */
  async updateSettings(settings: Partial<HolderSettings>): Promise<HolderSettings> {
    try {
      const offlineAction = {
        type: 'settings_update',
        data: settings,
        timestamp: new Date().toISOString(),
      };

      await this.queueOfflineAction(offlineAction);
      await this.syncOfflineActions();

      return await this.getSettings();
    } catch (error) {
      console.error('Failed to update settings:', error);
      throw error;
    }
  },

  /**
   * Update notification preferences via sync
   */
  async updateNotificationPreferences(
    preferences: NotificationPreferences
  ) {
    try {
      const offlineAction = {
        type: 'notification_preferences_update',
        data: preferences,
        timestamp: new Date().toISOString(),
      };

      await this.queueOfflineAction(offlineAction);
      return await this.syncOfflineActions();
    } catch (error) {
      console.error('Failed to update notification preferences:', error);
      throw error;
    }
  },

  /**
   * Update privacy settings via sync
   */
  async updatePrivacySettings(settings: PrivacySettings) {
    try {
      const offlineAction = {
        type: 'privacy_settings_update',
        data: settings,
        timestamp: new Date().toISOString(),
      };

      await this.queueOfflineAction(offlineAction);
      return await this.syncOfflineActions();
    } catch (error) {
      console.error('Failed to update privacy settings:', error);
      throw error;
    }
  },

  /**
   * Enable auto-share via sync
   */
  async enableAutoShare() {
    try {
      const offlineAction = {
        type: 'enable_auto_share',
        data: {},
        timestamp: new Date().toISOString(),
      };

      await this.queueOfflineAction(offlineAction);
      return await this.syncOfflineActions();
    } catch (error) {
      console.error('Failed to enable auto-share:', error);
      throw error;
    }
  },

  /**
   * Disable auto-share via sync
   */
  async disableAutoShare() {
    try {
      const offlineAction = {
        type: 'disable_auto_share',
        data: {},
        timestamp: new Date().toISOString(),
      };

      await this.queueOfflineAction(offlineAction);
      return await this.syncOfflineActions();
    } catch (error) {
      console.error('Failed to disable auto-share:', error);
      throw error;
    }
  },

  /**
   * Delete account via sync
   */
  async deleteAccount(password: string) {
    try {
      const offlineAction = {
        type: 'delete_account',
        data: { password },
        timestamp: new Date().toISOString(),
      };

      await this.queueOfflineAction(offlineAction);
      return await this.syncOfflineActions();
    } catch (error) {
      console.error('Failed to delete account:', error);
      throw error;
    }
  },

  /**
   * Export data
   */
  async exportData() {
    try {
      const profile = await this.getProfile();
      const settings = await this.getSettings();

      return {
        profile,
        settings,
        exportedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Failed to export data:', error);
      throw error;
    }
  },

  /**
   * Queue offline action
   */
  async queueOfflineAction(action: any) {
    // Implementation for offline queue
    console.log('Queued offline action:', action);
  },

  /**
   * Sync offline actions
   * Endpoint: POST /sync/
   */
  async syncOfflineActions() {
    try {
      const syncToken = 'sync_token_placeholder';
      const offlineActions: any[] = [];

      const response = await baseClient.post(`/sync/`, {
        sync_token: syncToken,
        last_sync_timestamp: new Date().toISOString(),
        offline_actions: offlineActions,
      });

      return response.data;
    } catch (error) {
      console.error('Failed to sync offline actions:', error);
      throw error;
    }
  },
};
