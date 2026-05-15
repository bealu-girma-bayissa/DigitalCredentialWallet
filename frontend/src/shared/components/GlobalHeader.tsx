import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, Settings, LogOut, Menu, X, ShieldCheck } from 'lucide-react';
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

  // Hide GlobalHeader in admin - sidebar handles navigation
  const isAdminDashboard = location.pathname.startsWith('/admin');
  
  if (isAdminDashboard) {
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
      {/* Global Header - shown on non-admin pages */}
      <div className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 shadow-sm z-40">
        <div className="max-w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          {/* Left: Logo/Brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleNavigate('/')}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <div className="h-8 w-8 bg-[#0056D2] rounded-lg flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
              <span className="hidden sm:inline font-semibold text-[#333333]">National Digital Wallet</span>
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
                className="relative p-2 text-[#666666] hover:bg-[#F8F9FA] rounded-lg transition-colors"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 bg-[#0056D2] text-white h-5 w-5 flex items-center justify-center p-0 text-xs">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Badge>
                )}
              </button>

              {/* Notifications Dropdown */}
              {notificationOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
                  <div className="p-4 border-b border-gray-100">
                    <h3 className="font-semibold text-[#333333]">Notifications</h3>
                    <p className="text-xs text-[#666666] mt-1">
                      {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                    </p>
                  </div>

                  {notificationsData && notificationsData.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                      {notificationsData.slice(0, 5).map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-3 hover:bg-[#F8F9FA] cursor-pointer transition-colors ${
                            notification.status !== 'read' ? 'bg-blue-50' : ''
                          }`}
                        >
                          <p className="text-sm font-medium text-[#333333] line-clamp-1">
                            {notification.notification}
                          </p>
                          <p className="text-xs text-[#666666] mt-1">
                            {new Date(notification.notification).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-[#666666]">
                      <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No notifications</p>
                    </div>
                  )}

                  <div className="p-3 border-t border-gray-100">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-[#0056D2] hover:bg-blue-50"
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
                className="p-2 text-[#666666] hover:bg-[#F8F9FA] rounded-lg transition-colors"
                title="Settings"
              >
                <Settings className="w-5 h-5" />
              </button>

              {/* Settings Dropdown */}
              {settingsOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                  <div className="p-2">
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-[#666666] hover:bg-[#F8F9FA]"
                      onClick={() => handleNavigate('/admin/send-notification')}
                    >
                      <Bell className="w-4 h-4 mr-2" />
                      Send Notification
                    </Button>

                    <Button
                      variant="ghost"
                      className="w-full justify-start text-[#666666] hover:bg-[#F8F9FA]"
                      onClick={() => handleNavigate('/admin/settings')}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Settings
                    </Button>

                    <div className="border-t border-gray-100 my-2" />

                    <Button
                      variant="ghost"
                      className="w-full justify-start text-[#E53E3E] hover:bg-red-50"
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