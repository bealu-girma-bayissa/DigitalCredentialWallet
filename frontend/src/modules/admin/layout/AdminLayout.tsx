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
        "fixed lg:sticky lg:top-0 z-50 bg-white transition-all duration-300 flex flex-col border-r border-[#E2E6EA]",
        "w-64 h-screen overflow-y-auto",
        sidebarExpanded ? 'lg:w-64' : 'lg:w-20',
        sidebarOpen ? 'translate-x-0' : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Header */}
        <div className="p-6 border-b border-[#F0F2F5] flex items-center justify-between flex-shrink-0">
          {sidebarExpanded ? (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-[#02B3E4] rounded-lg flex items-center justify-center shadow-lg shadow-[#02B3E4]/20">
                  <ShieldCheck size={22} className="text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base font-extrabold text-[#121A21]">Admin</h1>
                    <span className="px-1.5 py-0.5 bg-[#E6F6EC] text-[#389E0D] text-[9px] font-bold rounded border border-[#B7EB8F]">
                      PORTAL
                    </span>
                  </div>
                  <p className="text-[10px] font-medium text-[#5C6F84] truncate">{user?.email}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center w-full">
              <div className="h-10 w-10 bg-[#02B3E4] rounded-lg flex items-center justify-center shadow-lg shadow-[#02B3E4]/20">
                <ShieldCheck size={20} className="text-white" />
              </div>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="text-[#5C6F84] hover:text-[#121A21] hover:bg-[#F7F9FA] hidden lg:flex h-8 w-8"
            >
              <ChevronLeft size={18} className={cn("transition-transform", !sidebarExpanded && "rotate-180")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={closeSidebar}
              className="text-[#5C6F84] hover:text-[#121A21] hover:bg-[#F7F9FA] lg:hidden h-8 w-8"
            >
              <X size={18} />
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
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 relative group",
                  isActive
                    ? 'bg-[#02B3E4] text-white shadow-md shadow-[#02B3E4]/20'
                    : 'text-[#5C6F84] hover:bg-[#F7F9FA] hover:text-[#121A21]',
                  !sidebarExpanded && "lg:justify-center lg:px-2"
                )}
                title={!sidebarExpanded ? item.label : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                {sidebarExpanded && <span className="text-sm font-bold tracking-tight truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[#F0F2F5] space-y-1.5 flex-shrink-0">
          <button
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#F5222D] hover:bg-[#FFF1F0] hover:text-[#CF1322] transition-all duration-200",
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
      <main className="flex-1 overflow-auto bg-[#F7F9FA]">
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
