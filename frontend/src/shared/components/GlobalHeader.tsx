import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, Settings, LogOut, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useUnreadNotificationCount, useMyNotifications } from '@/modules/admin/features/notifications';
import { authStore } from '@/core/auth/authStore';
import { useAuth } from '@/app/providers/AuthProvider';

export function GlobalHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Get current user
  const session = authStore.getSession();
  const isAdmin = session?.user?.role === 'admin';

  // Only show header in admin dashboard
  const isAdminDashboard = location.pathname.startsWith('/admin');
  
  if (!isAdminDashboard) {
    return null;
  }

  // Queries - only fetch if admin
  const { data: unreadData } = useUnreadNotificationCount();
  const { data: notificationsData } = useMyNotifications();

  const unreadCount = unreadData?.unread_count || 0;

  // Close dropdowns when route changes
  useEffect(() => {
    setNotificationOpen(false);
    setSettingsOpen(false);
    setMobileMenuOpen(false);
  }, [location]);

  const { logout } = useAuth();
  const handleLogout = () => {
    toast.success('Logged out successfully');
    logout();
    navigate('/login');
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    setNotificationOpen(false);
    setSettingsOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Admin Header - Only visible in admin dashboard */}
      <div className="fixed top-0 left-0 right-0 bg-white border-b border-slate-200 shadow-sm z-40">
        <div className="max-w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          {/* Left: Logo/Brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleNavigate('/admin/dashboard')}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">DC</span>
              </div>
              <span className="hidden sm:inline font-semibold text-slate-900">Admin Panel</span>
            </button>
          </div>

          {/* Right: Icons */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotificationOpen(!notificationOpen);
                  setSettingsOpen(false);
                }}
                className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 bg-rose-500 text-white h-5 w-5 flex items-center justify-center p-0 text-xs">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Badge>
                )}
              </button>

              {/* Notifications Dropdown */}
              {notificationOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-slate-200 z-50 max-h-96 overflow-y-auto">
                  <div className="p-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-900">Notifications</h3>
                    <p className="text-xs text-slate-600 mt-1">
                      {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                    </p>
                  </div>

                  {notificationsData && notificationsData.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                      {notificationsData.slice(0, 5).map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-3 hover:bg-slate-50 cursor-pointer transition-colors ${
                            notification.status !== 'read' ? 'bg-indigo-50' : ''
                          }`}
                        >
                          <p className="text-sm font-medium text-slate-900 line-clamp-1">
                            {notification.notification}
                          </p>
                          <p className="text-xs text-slate-600 mt-1">
                            {new Date(notification.notification).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-slate-500">
                      <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No notifications</p>
                    </div>
                  )}

                  <div className="p-3 border-t border-slate-100">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-indigo-600 hover:bg-indigo-50"
                      onClick={() => handleNavigate('/admin/dashboard')}
                    >
                      View All
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Settings */}
            <div className="relative">
              <button
                onClick={() => {
                  setSettingsOpen(!settingsOpen);
                  setNotificationOpen(false);
                }}
                className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                title="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>

              {/* Settings Dropdown */}
              {settingsOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-slate-200 z-50">
                  <div className="p-2">
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-slate-700 hover:bg-slate-100"
                      onClick={() => handleNavigate('/admin/send-notification')}
                    >
                      <Bell className="w-4 h-4 mr-2" />
                      Send Notification
                    </Button>

                    <Button
                      variant="ghost"
                      className="w-full justify-start text-slate-700 hover:bg-slate-100"
                      onClick={() => handleNavigate('/admin/settings')}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Settings
                    </Button>

                    <div className="border-t border-slate-100 my-2" />

                    <Button
                      variant="ghost"
                      className="w-full justify-start text-rose-700 hover:bg-rose-50"
                      onClick={handleLogout}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Spacer to account for fixed header */}
      <div className="h-14" />
    </>
  );
}
