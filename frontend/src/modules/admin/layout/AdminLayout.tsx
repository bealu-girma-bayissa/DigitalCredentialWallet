import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  FileText, 
  BarChart3, 
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ShieldCheck,
  Tags
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/core/auth/useAuth';
import { cn } from '@/shared/utils/cn';
import { Breadcrumbs } from '@/shared/components/Breadcrumbs';

export const AdminLayout: React.FC = () => {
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
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/organizations', icon: Building2, label: 'Organizations' },
    { path: '/admin/organization-types', icon: Tags, label: 'Organization Types' },
    { path: '/admin/users', icon: Users, label: 'Users' },
    { path: '/admin/audit', icon: FileText, label: 'Audit Logs' },
    { path: '/admin/reports', icon: BarChart3, label: 'Reports' },
  ];

  const footerItems = [
    { path: '/admin/configuration', icon: Settings, label: 'Configuration' },
  ];

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:sticky lg:top-0 z-50 bg-slate-800 text-white transition-all duration-300 flex flex-col shadow-xl border-r border-slate-700",
        "w-64 h-screen overflow-y-auto",
        sidebarExpanded ? 'lg:w-64' : 'lg:w-20',
        sidebarOpen ? 'translate-x-0' : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Header */}
        <div className="p-6 border-b border-slate-700 flex items-center justify-between flex-shrink-0">
          {sidebarExpanded ? (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                  <ShieldCheck size={24} className="text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h1 className="text-lg font-bold text-white">Admin Portal</h1>
                    <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 text-xs font-semibold rounded border border-indigo-500/30">
                      ADMIN
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center w-full">
              <div className="h-10 w-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                <ShieldCheck size={20} className="text-white" />
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="text-slate-300 hover:text-white hover:bg-slate-700 hidden lg:flex"
            >
              <ChevronLeft size={20} className={cn("transition-transform", !sidebarExpanded && "rotate-180")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={closeSidebar}
              className="text-slate-300 hover:text-white hover:bg-slate-700 lg:hidden"
            >
              <X size={20} />
            </Button>
          </div>
        </div>

        {/* Navigation */}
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
                  "flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 relative group",
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-300 hover:bg-slate-700 hover:text-white',
                  !sidebarExpanded && "lg:justify-center lg:px-2"
                )}
                title={!sidebarExpanded ? item.label : undefined}
              >
                <Icon size={20} className="flex-shrink-0" />
                {sidebarExpanded && <span className="text-sm font-medium truncate">{item.label}</span>}
                {isActive && sidebarExpanded && (
                  <div className="absolute right-3 w-1.5 h-1.5 bg-white rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-700 space-y-1.5 flex-shrink-0">
          {footerItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 relative group",
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-300 hover:bg-slate-700 hover:text-white',
                  !sidebarExpanded && "lg:justify-center lg:px-2"
                )}
                title={!sidebarExpanded ? item.label : undefined}
              >
                <Icon size={20} className="flex-shrink-0" />
                {sidebarExpanded && <span className="text-sm font-medium truncate">{item.label}</span>}
              </Link>
            );
          })}
          
          <button
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-3 rounded-lg text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all duration-200 border border-transparent hover:border-rose-500/20",
              !sidebarExpanded && "lg:justify-center lg:px-2"
            )}
            title={!sidebarExpanded ? "Logout" : undefined}
          >
            <LogOut size={20} className="flex-shrink-0" />
            {sidebarExpanded && <span className="text-sm font-medium">Logout</span>}
          </button>

          {/* Keyboard Shortcuts Hint */}
          {sidebarExpanded && (
            <div className="mt-4 pt-4 border-t border-slate-700">
              <div className="px-3 py-2 bg-slate-700/50 rounded-lg">
                <p className="text-xs text-slate-400 mb-2 font-medium">Keyboard Shortcuts</p>
                <div className="space-y-1 text-xs text-slate-500">
                  <div className="flex items-center justify-between">
                    <span>Dashboard</span>
                    <kbd className="px-1.5 py-0.5 bg-slate-600 rounded text-slate-300">Alt+D</kbd>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Search</span>
                    <kbd className="px-1.5 py-0.5 bg-slate-600 rounded text-slate-300">Ctrl+K</kbd>
                  </div>
                </div>
              </div>
            </div>
          )}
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
            <h1 className="text-base font-semibold text-slate-900">Admin Portal</h1>
            <span className="px-2 py-0.5 bg-indigo-50 text-indigo-600 text-xs font-semibold rounded border border-indigo-200">
              ADMIN
            </span>
          </div>
          <div className="w-10" />
        </div>
        <Breadcrumbs />
        <Outlet />
      </main>
    </div>
  );
};
