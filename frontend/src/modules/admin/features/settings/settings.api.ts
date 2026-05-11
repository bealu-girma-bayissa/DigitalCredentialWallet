/**
 * Admin Settings API Service
 */

import { baseClient } from '@/core/api';

export interface AdminProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  organization: string;
  role: string;
  joinDate: string;
  isActive: boolean;
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
}

export interface NotificationPreferences {
  emailOnNewIssuer: boolean;
  emailOnCredentialIssued: boolean;
  emailOnVerification: boolean;
  emailOnUserActivity: boolean;
  emailOnSecurityAlert: boolean;
  smsOnSecurityAlert: boolean;
  pushNotifications: boolean;
}

export interface SecuritySettings {
  twoFactorEnabled: boolean;
  lastPasswordChange: string;
  loginAttempts: number;
  sessionTimeout: number;
  ipWhitelist: boolean;
}

export interface ActiveSession {
  id: string;
  device: string;
  browser: string;
  ipAddress: string;
  lastActive: string;
  isCurrent: boolean;
}

class AdminSettingsApi {
  async getProfile(): Promise<AdminProfile> {
    const response = await baseClient.get<AdminProfile>('/admin/profile/');
    return response.data;
  }

  async updateProfile(updates: Partial<AdminProfile>): Promise<AdminProfile> {
    const response = await baseClient.patch<AdminProfile>('/admin/profile/', updates);
    return response.data;
  }

  async changePassword(data: PasswordChangeRequest): Promise<{ message: string }> {
    const response = await baseClient.post<{ message: string }>('/admin/password/change/', data);
    return response.data;
  }

  async enableTwoFactor(): Promise<{ qrCode: string; secret: string }> {
    const response = await baseClient.post<{ qrCode: string; secret: string }>('/admin/2fa/enable/');
    return response.data;
  }

  async verifyTwoFactor(code: string): Promise<{ message: string; backupCodes: string[] }> {
    const response = await baseClient.post<{ message: string; backupCodes: string[] }>('/admin/2fa/verify/', { code });
    return response.data;
  }

  async disableTwoFactor(): Promise<{ message: string }> {
    const response = await baseClient.post<{ message: string }>('/admin/2fa/disable/');
    return response.data;
  }

  async getNotificationPreferences(): Promise<NotificationPreferences> {
    const response = await baseClient.get<NotificationPreferences>('/admin/notifications/preferences/');
    return response.data;
  }

  async updateNotificationPreferences(preferences: NotificationPreferences): Promise<NotificationPreferences> {
    const response = await baseClient.patch<NotificationPreferences>('/admin/notifications/preferences/', preferences);
    return response.data;
  }

  async getSecuritySettings(): Promise<SecuritySettings> {
    const response = await baseClient.get<SecuritySettings>('/admin/security/settings/');
    return response.data;
  }

  async updateSessionTimeout(minutes: number): Promise<{ message: string }> {
    const response = await baseClient.patch<{ message: string }>('/admin/security/settings/', { sessionTimeout: minutes });
    return response.data;
  }

  async getActiveSessions(): Promise<ActiveSession[]> {
    const response = await baseClient.get<ActiveSession[]>('/admin/security/sessions/');
    return response.data;
  }

  async terminateSession(sessionId: string): Promise<{ message: string }> {
    const response = await baseClient.post<{ message: string }>(`/admin/security/sessions/${sessionId}/terminate/`);
    return response.data;
  }

  async addIpToWhitelist(ipAddress: string): Promise<{ message: string }> {
    const response = await baseClient.post<{ message: string }>('/admin/security/ip-whitelist/', { ipAddress });
    return response.data;
  }

  async removeIpFromWhitelist(ipAddress: string): Promise<{ message: string }> {
    const response = await baseClient.delete<{ message: string }>(`/admin/security/ip-whitelist/${ipAddress}/`);
    return response.data;
  }
}

export const adminSettingsApi = new AdminSettingsApi();
