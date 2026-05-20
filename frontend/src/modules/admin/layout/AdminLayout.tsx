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
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:sticky lg:top-0 z-50 bg-white transition-all duration-300 flex flex-col border-r border-gray-200",
        "w-64 h-screen overflow-y-auto",
        sidebarExpanded ? 'lg:w-64' : 'lg:w-20',
        sidebarOpen ? 'translate-x-0' : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Header */}
        <div className="p-5 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          {sidebarExpanded ? (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 bg-[#E5F0FF] rounded-lg flex items-center justify-center border border-[#B3D4FF] shadow-sm flex-shrink-0">
                  <ShieldCheck size={18} className="text-[#0056D2]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-sm font-bold text-[#121A21]">Admin</h1>
                    <span className="px-1.5 py-0.5 bg-[#E5F0FF] text-[#0056D2] text-[10px] font-bold rounded border border-[#B3D4FF] leading-none">
                      PORTAL
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-[#5C6F84] truncate leading-tight mt-0.5">{user?.email}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center w-full">
              <div className="h-9 w-9 bg-[#E5F0FF] rounded-lg flex items-center justify-center border border-[#B3D4FF] shadow-sm">
                <ShieldCheck size={18} className="text-[#0056D2]" />
              </div>
            </div>
          )}
          <div className="flex items-center gap-1 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="text-[#666666] hover:text-[#333333] hover:bg-[#F8F9FA] hidden lg:flex h-7 w-7"
            >
              <ChevronLeft size={16} className={cn("transition-transform", !sidebarExpanded && "rotate-180")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={closeSidebar}
              className="text-[#666666] hover:text-[#333333] hover:bg-[#F8F9FA] lg:hidden h-7 w-7"
            >
              <X size={16} />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname.startsWith(item.path);
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 relative group",
                  isActive
                    ? 'bg-[#E5F0FF] text-[#0056D2] shadow-sm'
                    : 'text-[#5C6F84] hover:bg-[#F8F9FA] hover:text-[#0056D2]',
                  !sidebarExpanded && "lg:justify-center lg:px-2"
                )}
                title={!sidebarExpanded ? item.label : undefined}
              >
                <Icon size={17} className={cn("flex-shrink-0", isActive ? "text-[#0056D2]" : "text-[#5C6F84]")} />
                {sidebarExpanded && <span className="text-[13px] font-medium truncate leading-tight">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-gray-200 flex-shrink-0">
          <button
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[#E53E3E] hover:bg-red-50 hover:text-[#C53030] transition-all duration-200",
              !sidebarExpanded && "lg:justify-center lg:px-2"
            )}
            title={!sidebarExpanded ? "Logout" : undefined}
          >
            <LogOut size={17} className="flex-shrink-0" />
            {sidebarExpanded && <span className="text-[13px] font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-[#F8F9FA] admin-content">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-[#666666] hover:bg-[#F8F9FA]"
          >
            <Menu size={20} />
          </Button>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold text-[#333333]">Admin Portal</h1>
            <span className="px-1.5 py-0.5 bg-[#F8F9FA] text-[#0056D2] text-[10px] font-semibold rounded border border-gray-200 leading-none">
              ADMIN
            </span>
          </div>
          <div className="w-8" />
        </div>
        <Breadcrumbs />
        <Outlet />
      </main>
    </div>
  );
};