/**
 * Admin Notifications React Query Hooks
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminNotificationsApi, SendNotificationRequest } from './notifications.api';
import { toast } from 'sonner';

const NOTIFICATIONS_QUERY_KEYS = {
  list: ['admin', 'notifications', 'list'],
  myNotifications: ['admin', 'notifications', 'my'],
  unreadCount: ['admin', 'notifications', 'unread'],
  recipients: ['admin', 'notifications', 'recipients'],
};

export function useSendNotification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SendNotificationRequest) => adminNotificationsApi.sendNotification(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEYS.list });
      toast.success(`Notification sent to ${data.recipientsCount} recipients`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to send notification');
    },
  });
}

export function useNotifications(page: number = 1, pageSize: number = 25) {
  return useQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEYS.list, page, pageSize],
    queryFn: () => adminNotificationsApi.getNotifications(page, pageSize),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useNotificationDetails(id: string) {
  return useQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEYS.list, id],
    queryFn: () => adminNotificationsApi.getNotificationDetails(id),
    staleTime: 5 * 60 * 1000,
    enabled: !!id,
  });
}

export function useNotificationRecipients(notificationId: string) {
  return useQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEYS.recipients, notificationId],
    queryFn: () => adminNotificationsApi.getNotificationRecipients(notificationId),
    staleTime: 5 * 60 * 1000,
    enabled: !!notificationId,
  });
}

export function useMyNotifications() {
  return useQuery({
    queryKey: NOTIFICATIONS_QUERY_KEYS.myNotifications,
    queryFn: () => adminNotificationsApi.getMyNotifications(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: NOTIFICATIONS_QUERY_KEYS.unreadCount,
    queryFn: () => adminNotificationsApi.getUnreadCount(),
    staleTime: 1 * 60 * 1000, // 1 minute
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) => adminNotificationsApi.markAsRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEYS.myNotifications });
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEYS.unreadCount });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to mark notification as read');
    },
  });
}
