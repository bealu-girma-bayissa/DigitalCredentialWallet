import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { issuerNotificationsApi } from './issuer-notifications.api';
import type { IssuerNotification } from './issuer-notifications.api';

const ISSUER_QUERY_KEY = ['issuer'];
const NOTIFICATIONS_QUERY_KEY = [...ISSUER_QUERY_KEY, 'notifications'];

export function useIssuerNotifications(limit: number = 20, offset: number = 0) {
  return useQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEY, 'list', limit, offset],
    queryFn: () => issuerNotificationsApi.getNotifications(limit, offset),
    staleTime: 5 * 60 * 1000,
    refetchInterval: 30 * 1000,
  });
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: [...NOTIFICATIONS_QUERY_KEY, 'unread-count'],
    queryFn: () => issuerNotificationsApi.getUnreadCount(),
    staleTime: 1 * 60 * 1000,
    refetchInterval: 30 * 1000,
  });
}

export function useMarkNotificationAsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => issuerNotificationsApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
  });
}

export function useMarkAllNotificationsAsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => issuerNotificationsApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => issuerNotificationsApi.deleteNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });
    },
  });
}
