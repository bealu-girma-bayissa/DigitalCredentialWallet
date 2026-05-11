import { apiClient } from '@/src/services/api';

export interface IssuerNotification {
  id: string;
  type: 'credential_issued' | 'credential_revoked' | 'bulk_job_complete' | 'verification_activity' | 'account_status' | 'security_alert';
  title: string;
  message: string;
  status: 'unread' | 'read';
  created_at: string;
  read_at?: string;
}

class IssuerNotificationsApi {
  async getNotifications(limit: number = 20, offset: number = 0): Promise<{
    count: number;
    results: IssuerNotification[];
  }> {
    const response = await apiClient.get('/issuer/notifications/', {
      params: { limit, offset },
    });
    return response.data;
  }

  async getUnreadCount(): Promise<{ unread_count: number }> {
    const response = await apiClient.get('/issuer/notifications/unread-count/');
    return response.data;
  }

  async markAsRead(id: string): Promise<void> {
    await apiClient.post(`/issuer/notifications/${id}/mark-read/`, {});
  }

  async markAllAsRead(): Promise<void> {
    await apiClient.post('/issuer/notifications/mark-all-read/', {});
  }

  async deleteNotification(id: string): Promise<void> {
    await apiClient.delete(`/issuer/notifications/${id}/`);
  }
}

export const issuerNotificationsApi = new IssuerNotificationsApi();
