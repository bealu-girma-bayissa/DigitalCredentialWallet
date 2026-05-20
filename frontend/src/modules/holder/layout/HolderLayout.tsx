/**
 * Holder Layout
 * 
 * Main layout for the holder module
 */

import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Wallet,
  History,
  Bell,
  Settings,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  Banknote,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/app/providers/AuthProvider';

function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export const HolderLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [sidebarExpanded, setSidebarExpanded] = React.useState(true);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navItems = [
    { path: '/holder/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/holder/credentials', icon: Wallet, label: 'Credentials' },
    { path: '/holder/verification-history', icon: History, label: 'Verification History' },
    { path: '/holder/notifications', icon: Bell, label: 'Notifications' },
    { path: '/holder/settings', icon: Settings, label: 'Settings' },
    { path: '/holder/support', icon: LifeBuoy, label: 'Support' },
  ];

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky lg:top-0 z-50 bg-white text-gray-900 transition-all duration-300 flex flex-col border-r border-[#E2E6EA]',
          'w-64 h-screen overflow-y-auto',
          sidebarExpanded ? 'lg:w-64' : 'lg:w-20',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="p-6 border-b border-[#F0F2F5] flex items-center justify-between flex-shrink-0">
          {sidebarExpanded ? (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 bg-gradient-to-br from-violet-500 to-violet-600 rounded-lg flex items-center justify-center shadow-lg">
                  <Wallet size={24} className="text-gray-900" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-lg font-bold text-[#121A21]">My Wallet</h1>
                    <span className="px-2 py-0.5 bg-[#E5F0FF] text-[#0056D2] text-xs font-semibold rounded border border-[#B3D4FF]">
                      HOLDER
                    </span>
                  </div>
                  <p className="text-xs text-[#5C6F84] truncate">{user?.email}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center w-full">
              <div className="h-10 w-10 bg-[#E5F0FF] rounded-lg flex items-center justify-center border border-[#B3D4FF] shadow-sm">
                <Wallet size={20} className="text-[#0056D2]" />
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 hidden lg:flex"
            >
              <ChevronLeft
                size={20}
                className={cn('transition-transform', !sidebarExpanded && 'rotate-180')}
              />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={closeSidebar}
              className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 lg:hidden"
            >
              <X size={20} />
            </Button>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={cn(
                  'flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200',
                  isActive
                    ? 'bg-[#E5F0FF] text-[#0056D2] shadow-sm'
                    : 'text-[#5C6F84] hover:bg-[#F7F9FA] hover:text-[#121A21]',
                  !sidebarExpanded && 'lg:justify-center lg:px-2'
                )}
                title={!sidebarExpanded ? item.label : undefined}
              >
                <Icon size={20} className={cn("flex-shrink-0", isActive ? "text-[#0056D2]" : "text-[#5C6F84]")} />
                {sidebarExpanded && (
                  <span className="text-sm font-medium truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#F0F2F5] flex-shrink-0">
          <button
            onClick={handleLogout}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-3 rounded-lg text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all duration-200 border border-transparent hover:border-rose-500/20',
              !sidebarExpanded && 'lg:justify-center lg:px-2'
            )}
            title={!sidebarExpanded ? 'Logout' : undefined}
          >
            <LogOut size={20} className="flex-shrink-0" />
            {sidebarExpanded && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-50">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-slate-700 hover:bg-slate-100"
          >
            <Menu size={24} />
          </Button>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-slate-900">My Wallet</h1>
            <span className="px-2 py-0.5 bg-violet-50 text-violet-600 text-xs font-semibold rounded border border-violet-200">
              HOLDER
            </span>
          </div>
          <div className="w-10" />
        </div>
        <Outlet />
      </main>
    </div>
  );
};
