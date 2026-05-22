import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  FileText, 
  BarChart3, 
  Settings,
  Bell,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ShieldCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/app/providers/AuthProvider';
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
    { path: '/admin/users', icon: Users, label: 'Users' },
    { path: '/admin/audit', icon: FileText, label: 'Audit Logs' },
    { path: '/admin/reports', icon: BarChart3, label: 'Reports' },
    { path: '/admin/settings', icon: Settings, label: 'Settings' },
    { path: '/admin/send-notification', icon: Bell, label: 'Notifications' },
    { path: '/admin/support', icon: LifeBuoy, label: 'Support' },
  ];

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar — Dark Green matching Issuer/Verifier */}
      <aside className={cn(
        "fixed lg:sticky lg:top-0 z-50 bg-gradient-to-b from-[#1A3A2A] to-[#234A38] transition-all duration-300 flex flex-col border-r border-[#D4A953]/15",
        "h-screen overflow-y-auto",
        sidebarExpanded ? 'w-64 lg:w-72' : 'w-64 lg:w-20',
        sidebarOpen ? 'translate-x-0' : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Header */}
        <div className="p-4 xs:p-5 sm:p-6 border-b border-[#D4A953]/15 flex items-center justify-between flex-shrink-0">
          {sidebarExpanded ? (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-[#D4A953]/15 rounded-lg flex items-center justify-center border border-[#D4A953]/30 shadow-sm">
                  <ShieldCheck size={22} className="text-[#D4A953]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base font-extrabold text-white">Admin</h1>
                    <span className="px-1.5 py-0.5 bg-[#D4A953]/15 text-[#D4A953] text-[9px] font-bold rounded border border-[#D4A953]/30">
                      PORTAL
                    </span>
                  </div>
                  <p className="text-[10px] font-medium text-white/50 truncate">{user?.email}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center w-full">
              <div className="h-10 w-10 bg-[#D4A953]/15 rounded-lg flex items-center justify-center border border-[#D4A953]/30 shadow-sm">
                <ShieldCheck size={20} className="text-[#D4A953]" />
              </div>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="text-white/50 hover:text-[#D4A953] hover:bg-white/5 hidden lg:flex h-8 w-8"
            >
              <ChevronLeft size={18} className={cn("transition-transform", !sidebarExpanded && "rotate-180")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={closeSidebar}
              className="text-white/50 hover:text-[#D4A953] hover:bg-white/5 lg:hidden h-8 w-8"
            >
              <X size={18} />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 xs:p-4 space-y-1.5 xs:space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 relative group",
                  isActive
                    ? 'bg-[#D4A953]/15 text-[#D4A953] shadow-sm border border-[#D4A953]/20'
                    : 'text-white/60 hover:bg-white/5 hover:text-white',
                  !sidebarExpanded && "lg:justify-center lg:px-2"
                )}
                title={!sidebarExpanded ? item.label : undefined}
              >
                <Icon size={18} className={cn("flex-shrink-0", isActive ? "text-[#D4A953]" : "text-white/50")} />
                {sidebarExpanded && <span className="text-sm font-bold tracking-tight truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[#D4A953]/15 space-y-1.5 flex-shrink-0">
          <button
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200",
              !sidebarExpanded && "lg:justify-center lg:px-2"
            )}
            title={!sidebarExpanded ? "Logout" : undefined}
          >
            <LogOut size={18} className="flex-shrink-0" />
            {sidebarExpanded && <span className="text-sm font-bold tracking-tight">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-[#F7F5F0] admin-content">
        {/* Mobile Header */}
        <div className="lg:hidden bg-gradient-to-r from-[#1A3A2A] to-[#234A38] border-b border-[#D4A953]/15 px-3 xs:px-4 py-2.5 xs:py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-white/70 hover:bg-white/10 h-9 w-9 xs:h-10 xs:w-10"
          >
            <Menu className="w-5 h-5 xs:w-6 xs:h-6" />
          </Button>
          <div className="flex items-center gap-2">
            <h1 className="text-sm xs:text-base sm:text-base font-semibold text-white">Admin Portal</h1>
            <span className="px-2 py-0.5 bg-[#D4A953]/15 text-[#D4A953] text-xs font-semibold rounded border border-[#D4A953]/30">
              ADMIN
            </span>
          </div>
          <div className="w-9 xs:w-10" />
        </div>
        <Breadcrumbs />
        <Outlet />
      </main>
    </div>
  );
};