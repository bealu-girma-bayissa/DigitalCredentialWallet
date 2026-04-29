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
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  Banknote,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/core/auth/useAuth';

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
    { path: '/holder/settings', icon: Settings, label: 'Settings' },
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
          'fixed lg:relative z-50 bg-gradient-to-b from-indigo-900 to-indigo-950 text-white transition-all duration-300 flex flex-col border-r border-indigo-800',
          'w-64 h-screen overflow-y-auto',
          sidebarExpanded ? 'lg:w-64' : 'lg:w-20',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="p-4 border-b border-indigo-800 flex items-center justify-between bg-indigo-950">
          {sidebarExpanded ? (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                  <Wallet size={20} className="text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-white truncate">My Wallet</h1>
                  <p className="text-xs text-indigo-300 truncate">{user?.email}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:hidden" />
          )}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="text-indigo-300 hover:bg-indigo-800 hidden lg:flex"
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
              className="text-indigo-300 hover:bg-indigo-800 lg:hidden"
            >
              <X size={20} />
            </Button>
          </div>
        </div>

        <nav className="p-2 lg:p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200',
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-indigo-200 hover:bg-indigo-800/50 hover:text-white',
                  !sidebarExpanded && 'lg:justify-center lg:px-2'
                )}
                title={!sidebarExpanded ? item.label : undefined}
              >
                <Icon size={20} className="flex-shrink-0" />
                {sidebarExpanded && (
                  <span className="text-sm font-medium truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-2 lg:p-4 border-t border-indigo-800 mt-auto bg-indigo-950">
          <button
            onClick={handleLogout}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-indigo-200 hover:bg-rose-900/20 hover:text-rose-400 transition-all duration-200',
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
        <div className="lg:hidden bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-slate-700"
          >
            <Menu size={24} />
          </Button>
          <h1 className="text-lg font-semibold text-slate-900">My Wallet</h1>
          <div className="w-10" />
        </div>
        <div className="p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
