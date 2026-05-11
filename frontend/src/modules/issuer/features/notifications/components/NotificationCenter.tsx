import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  useIssuerNotifications,
  useUnreadNotificationCount,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
  useDeleteNotification,
} from '../issuer-notifications.hook';
import { Bell, Trash2, CheckCircle, AlertCircle, Info, Zap } from 'lucide-react';
import type { IssuerNotification } from '../issuer-notifications.api';

export function NotificationCenter() {
  const [limit] = useState(20);
  const [offset] = useState(0);

  const { data: notifications, isLoading } = useIssuerNotifications(limit, offset);
  const { data: unreadCount } = useUnreadNotificationCount();
  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();
  const deleteNotification = useDeleteNotification();

  const getIcon = (type: IssuerNotification['type']) => {
    switch (type) {
      case 'credential_issued':
        return <CheckCircle className="w-5 h-5 text-emerald-600" />;
      case 'credential_revoked':
        return <AlertCircle className="w-5 h-5 text-rose-600" />;
      case 'bulk_job_complete':
        return <Zap className="w-5 h-5 text-amber-600" />;
      case 'security_alert':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getColor = (type: IssuerNotification['type']) => {
    switch (type) {
      case 'credential_issued':
        return 'bg-emerald-50 border-emerald-200';
      case 'credential_revoked':
        return 'bg-rose-50 border-rose-200';
      case 'bulk_job_complete':
        return 'bg-amber-50 border-amber-200';
      case 'security_alert':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsRead.mutateAsync(id);
    } catch (error: any) {
      toast.error(error.message || 'Failed to mark as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead.mutateAsync();
      toast.success('All notifications marked as read');
    } catch (error: any) {
      toast.error(error.message || 'Failed to mark all as read');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNotification.mutateAsync(id);
      toast.success('Notification deleted');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete');
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading notifications...</div>;
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-violet-600" />
          <CardTitle className="text-lg font-bold text-slate-800">
            Notifications
            {unreadCount && unreadCount.unread_count > 0 && (
              <Badge className="ml-2 bg-rose-100 text-rose-700 border-0">
                {unreadCount.unread_count}
              </Badge>
            )}
          </CardTitle>
        </div>
        {unreadCount && unreadCount.unread_count > 0 && (
          <Button
            size="sm"
            variant="outline"
            onClick={handleMarkAllAsRead}
            className="rounded-lg"
          >
            Mark all as read
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-6">
        {!notifications || notifications.results.length === 0 ? (
          <p className="text-center text-slate-500 py-8">No notifications</p>
        ) : (
          <div className="space-y-3">
            {notifications.results.map((notif) => (
              <div
                key={notif.id}
                className={`flex items-start gap-4 p-4 rounded-lg border-2 transition-colors ${getColor(notif.type)} ${
                  notif.status === 'unread' ? 'border-current' : 'border-slate-200'
                }`}
              >
                <div className="flex-shrink-0 mt-1">{getIcon(notif.type)}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800">{notif.title}</p>
                  <p className="text-sm text-slate-600 mt-1">{notif.message}</p>
                  <p className="text-xs text-slate-500 mt-2">
                    {new Date(notif.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {notif.status === 'unread' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleMarkAsRead(notif.id)}
                      className="rounded-lg"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(notif.id)}
                    className="rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
