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
    { path: '/admin/trust-registry', icon: ShieldCheck, label: 'Trust Registry' },
    { path: '/admin/dids', icon: ShieldCheck, label: 'DIDs' },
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
        <div className="p-6 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          {sidebarExpanded ? (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-[#E5F0FF] rounded-lg flex items-center justify-center border border-[#B3D4FF] shadow-sm">
                  <ShieldCheck size={22} className="text-[#0056D2]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base font-bold text-[#121A21]">Admin</h1>
                    <span className="px-1.5 py-0.5 bg-[#E5F0FF] text-[#0056D2] text-[9px] font-bold rounded border border-[#B3D4FF]">
                      PORTAL
                    </span>
                  </div>
                  <p className="text-[10px] font-medium text-[#5C6F84] truncate">{user?.email}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center w-full">
              <div className="h-10 w-10 bg-[#E5F0FF] rounded-lg flex items-center justify-center border border-[#B3D4FF] shadow-sm">
                <ShieldCheck size={20} className="text-[#0056D2]" />
              </div>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="text-[#666666] hover:text-[#333333] hover:bg-[#F8F9FA] hidden lg:flex h-8 w-8"
            >
              <ChevronLeft size={18} className={cn("transition-transform", !sidebarExpanded && "rotate-180")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={closeSidebar}
              className="text-[#666666] hover:text-[#333333] hover:bg-[#F8F9FA] lg:hidden h-8 w-8"
            >
              <X size={18} />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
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
                    ? 'bg-[#E5F0FF] text-[#0056D2] shadow-sm'
                    : 'text-[#5C6F84] hover:bg-[#F8F9FA] hover:text-[#0056D2]',
                  !sidebarExpanded && "lg:justify-center lg:px-2"
                )}
                title={!sidebarExpanded ? item.label : undefined}
              >
                <Icon size={18} className={cn("flex-shrink-0", isActive ? "text-[#0056D2]" : "text-[#5C6F84]")} />
                {sidebarExpanded && <span className="text-sm font-semibold truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 space-y-1.5 flex-shrink-0">
          <button
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#E53E3E] hover:bg-red-50 hover:text-[#C53030] transition-all duration-200",
              !sidebarExpanded && "lg:justify-center lg:px-2"
            )}
            title={!sidebarExpanded ? "Logout" : undefined}
          >
            <LogOut size={18} className="flex-shrink-0" />
            {sidebarExpanded && <span className="text-sm font-semibold">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-[#F8F9FA]">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-[#666666] hover:bg-[#F8F9FA]"
          >
            <Menu size={24} />
          </Button>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-semibold text-[#333333]">Admin Portal</h1>
            <span className="px-2 py-0.5 bg-[#F8F9FA] text-[#0056D2] text-xs font-semibold rounded border border-gray-200">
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