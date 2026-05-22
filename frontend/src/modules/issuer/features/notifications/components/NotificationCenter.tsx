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
        return <CheckCircle className="w-4 h-4 text-[#1A3A2A]" />;
      case 'credential_revoked':
        return <AlertCircle className="w-4 h-4 text-rose-500" />;
      case 'bulk_job_complete':
        return <Zap className="w-4 h-4 text-[#D4A953]" />;
      case 'security_alert':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Info className="w-4 h-4 text-[#7A8580]" />;
    }
  };

  const getColor = (type: IssuerNotification['type']) => {
    switch (type) {
      case 'credential_issued':
        return 'bg-[#1A3A2A]/5';
      case 'credential_revoked':
        return 'bg-rose-500/5';
      case 'bulk_job_complete':
        return 'bg-[#D4A953]/5';
      case 'security_alert':
        return 'bg-red-500/5';
      default:
        return 'bg-slate-500/5';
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
    return (
      <div className="flex items-center justify-center py-12 text-[#7A8580] text-xs font-bold uppercase tracking-widest animate-pulse">
        Accessing Notifications...
      </div>
    );
  }

  return (
    <Card className="border-0 shadow-none bg-white">
      <CardHeader className="border-b border-[#E2DDD4] bg-[#FAFAF7] flex items-center justify-between p-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-[#D4A953]/10 rounded-lg text-[#D4A953] border border-[#D4A953]/20">
            <Bell className="w-4 h-4" />
          </div>
          <CardTitle className="text-xs font-bold text-[#1A2820] flex items-center gap-2 uppercase tracking-widest font-poppins">
            Notifications
            {unreadCount && unreadCount.unread_count > 0 && (
              <span className="inline-flex items-center justify-center px-2 py-0.5 text-[9px] font-black bg-rose-500/10 text-rose-600 border border-rose-500/20 rounded-full tracking-normal">
                {unreadCount.unread_count}
              </span>
            )}
          </CardTitle>
        </div>
        {unreadCount && unreadCount.unread_count > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={handleMarkAllAsRead}
            className="h-8 px-3 rounded-lg border border-[#E2DDD4] text-[10px] font-bold text-[#D4A953] hover:text-[#C49A45] hover:bg-[#FAFAF7] transition-all uppercase tracking-wider"
          >
            Mark all
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-5 max-h-[380px] overflow-y-auto custom-scrollbar">
        {!notifications || notifications.results.length === 0 ? (
          <div className="text-center py-10">
            <div className="h-12 w-12 rounded-xl bg-[#FAFAF7] border border-[#E2DDD4] flex items-center justify-center mx-auto mb-3 text-[#D4A953] shadow-inner">
              <Bell className="w-5 h-5 opacity-60" />
            </div>
            <p className="text-xs font-bold text-[#1A2820] uppercase tracking-wider">Ledger Silent</p>
            <p className="text-[10px] font-medium text-[#7A8580] mt-1 leading-relaxed max-w-xs mx-auto">No pending alerts or notifications on this channel.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.results.map((notif) => (
              <div
                key={notif.id}
                className={`flex items-start gap-3 p-4 rounded-xl border transition-all duration-300 ${getColor(notif.type)} ${
                  notif.status === 'unread' 
                    ? 'border-[#D4A953]/50 shadow-inner' 
                    : 'border-[#E2DDD4]/40'
                }`}
              >
                <div className="flex-shrink-0 mt-0.5">{getIcon(notif.type)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#1A2820] leading-snug">{notif.title}</p>
                  <p className="text-[11px] font-medium text-[#7A8580] leading-normal mt-1">{notif.message}</p>
                  <p className="text-[9px] font-bold text-[#7A8580]/60 mt-2 uppercase tracking-wider font-mono">
                    {new Date(notif.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  {notif.status === 'unread' && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleMarkAsRead(notif.id)}
                      className="h-7 w-7 p-0 rounded-lg hover:bg-[#D4A953]/10 text-[#D4A953] hover:text-[#C49A45] transition-all border border-[#E2DDD4]/60 bg-white"
                      title="Mark as read"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(notif.id)}
                    className="h-7 w-7 p-0 rounded-lg text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 transition-all border border-[#E2DDD4]/60 bg-white"
                    title="Delete notification"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
