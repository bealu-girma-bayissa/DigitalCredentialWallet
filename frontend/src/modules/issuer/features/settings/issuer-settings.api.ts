/**
 * Issuer Settings API Client
 * 
 * API methods for issuer settings, preferences, and security configurations.
 */

import { apiClient } from '@/src/services/api';

export interface IssuerSettings {
  profile: {
    name: string;
    logo_url?: string;
    seal_url?: string;
    brand_color: string;
    website_url?: string;
    official_email?: string;
    official_phone?: string;
  };
  branding: {
    logo_url?: string;
    seal_url?: string;
    brand_color: string;
  };
  status: {
    issuer_status: 'pending' | 'approved' | 'revoked';
    is_active: boolean;
    approval_date?: string;
  };
  contact: {
    email?: string;
    phone?: string;
    website?: string;
  };
}

export interface IssuerBranding {
  logo_url?: string;
  seal_url?: string;
  brand_color?: string;
}

export interface IssuerContactInfo {
  official_email?: string;
  official_phone?: string;
  website_url?: string;
}

export interface NotificationPreferences {
  email_on_credential_issued: boolean;
  email_on_credential_revoked: boolean;
  email_on_bulk_job_complete: boolean;
  email_on_verification_activity: boolean;
  email_on_account_status_change: boolean;
  email_on_security_alert: boolean;
  push_notifications: boolean;
  notification_frequency: 'immediate' | 'daily' | 'weekly';
}

export interface SecuritySettings {
  api_enabled: boolean;
  api_rate_limit: number;
  ip_whitelist_enabled: boolean;
  ip_whitelist: string[];
  webhook_enabled: boolean;
  webhook_url?: string;
  webhook_secret?: string;
  audit_log_retention_days: number;
}

export interface ApiCredentials {
  client_id: string;
  client_secret: string;
  sandbox_enabled: boolean;
  production_enabled: boolean;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  description: string;
  performed_by: string;
  ip_address?: string;
  timestamp: string;
}

export interface AuditLogResponse {
  total: number;
  limit: number;
  offset: number;
  logs: AuditLogEntry[];
}

class IssuerSettingsApi {
  /**
   * Get all issuer settings
   */
  async getSettings(): Promise<IssuerSettings> {
    const response = await apiClient.get('/issuer/settings/');
    return response.data;
  }

  /**
   * Update issuer branding
   */
  async updateBranding(data: IssuerBranding): Promise<IssuerBranding> {
    const response = await apiClient.patch('/issuer/settings/branding/', data);
    return response.data;
  }

  /**
   * Update issuer contact information
   */
  async updateContactInfo(data: IssuerContactInfo): Promise<IssuerContactInfo> {
    const response = await apiClient.patch('/issuer/settings/contact/', data);
    return response.data;
  }

  /**
   * Get notification preferences
   */
  async getNotificationPreferences(): Promise<NotificationPreferences> {
    const response = await apiClient.get('/issuer/settings/notifications/');
    return response.data;
  }

  /**
   * Update notification preferences
   */
  async updateNotificationPreferences(
    preferences: Partial<NotificationPreferences>
  ): Promise<NotificationPreferences> {
    const response = await apiClient.patch(
      '/issuer/settings/notifications/',
      preferences
    );
    return response.data;
  }

  /**
   * Get security settings
   */
  async getSecuritySettings(): Promise<SecuritySettings> {
    const response = await apiClient.get('/issuer/settings/security/');
    return response.data;
  }

  /**
   * Update security settings
   */
  async updateSecuritySettings(
    settings: Partial<SecuritySettings>
  ): Promise<SecuritySettings> {
    const response = await apiClient.patch(
      '/issuer/settings/security/',
      settings
    );
    return response.data;
  }

  /**
   * Get API credentials
   */
  async getApiCredentials(): Promise<ApiCredentials> {
    const response = await apiClient.get('/issuer/settings/api-credentials/');
    return response.data;
  }

  /**
   * Regenerate API credentials
   */
  async regenerateApiCredentials(): Promise<ApiCredentials> {
    const response = await apiClient.post(
      '/issuer/settings/api-credentials/regenerate/',
      {}
    );
    return response.data;
  }

  /**
   * Get audit log
   */
  async getAuditLog(limit: number = 50, offset: number = 0): Promise<AuditLogResponse> {
    const response = await apiClient.get('/issuer/settings/audit-log/', {
      params: { limit, offset },
    });
    return response.data;
  }
}

export const issuerSettingsApi = new IssuerSettingsApi();
