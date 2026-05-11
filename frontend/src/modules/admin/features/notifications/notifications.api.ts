/**
 * Admin Notifications API Service
 */

import { baseClient } from '@/core/api';

export interface UserNotification {
  id: string;
  adminEmail: string;
  title: string;
  message: string;
  recipientType: 'all_users' | 'all_holders' | 'all_issuers' | 'all_verifiers' | 'specific_user' | 'specific_organization';
  targetUserId?: string;
  targetOrganizationId?: string;
  status: 'pending' | 'sent' | 'failed';
  recipientsCount: number;
  sentCount: number;
  failedCount: number;
  createdAt: string;
  sentAt?: string;
}

export interface SendNotificationRequest {
  title: string;
  message: string;
  recipientType: 'all_users' | 'all_holders' | 'all_issuers' | 'all_verifiers' | 'specific_user' | 'specific_organization';
  targetUserId?: string;
  targetOrganizationId?: string;
}

export interface NotificationRecipient {
  id: string;
  notification: string;
  recipientEmail: string;
  recipientRole: string;
  status: 'pending' | 'delivered' | 'read' | 'failed';
  deliveredAt?: string;
  readAt?: string;
}

class AdminNotificationsApi {
  async sendNotification(data: SendNotificationRequest): Promise<UserNotification> {
    const response = await baseClient.post<UserNotification>('/admin/user-notifications/', {
      title: data.title,
      message: data.message,
      recipient_type: data.recipientType,
      target_user_id: data.targetUserId,
      target_organization_id: data.targetOrganizationId,
    });
    return response.data;
  }

  async getNotifications(page: number = 1, pageSize: number = 25): Promise<{
    count: number;
    next: string | null;
    previous: string | null;
    results: UserNotification[];
  }> {
    const response = await baseClient.get('/admin/user-notifications/', {
      params: { page, page_size: pageSize },
    });
    return response.data;
  }

  async getNotificationDetails(id: string): Promise<UserNotification> {
    const response = await baseClient.get<UserNotification>(`/admin/user-notifications/${id}/`);
    return response.data;
  }

  async getNotificationRecipients(notificationId: string): Promise<NotificationRecipient[]> {
    const response = await baseClient.get<NotificationRecipient[]>('/admin/notification-recipients/', {
      params: { notification_id: notificationId },
    });
    return response.data;
  }

  async getMyNotifications(): Promise<NotificationRecipient[]> {
    const response = await baseClient.get<NotificationRecipient[]>('/admin/user-notifications/my_notifications/');
    return response.data;
  }

  async getUnreadCount(): Promise<{ unread_count: number }> {
    const response = await baseClient.get<{ unread_count: number }>('/admin/user-notifications/unread_count/');
    return response.data;
  }

  async markAsRead(notificationId: string): Promise<{ message: string }> {
    const response = await baseClient.post<{ message: string }>(`/admin/user-notifications/${notificationId}/mark_as_read/`);
    return response.data;
  }
}

export const adminNotificationsApi = new AdminNotificationsApi();
