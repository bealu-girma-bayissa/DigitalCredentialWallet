import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  FolderOpen, 
  FileType, 
  Layout,
  Activity,
  Bell,
  Settings,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/app/providers/AuthProvider';
import { cn } from '@/shared/utils/cn';

const navItems = [
  { path: '/issuer/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/issuer/issue', icon: FileText, label: 'Issue Credential' },
  { path: '/issuer/credentials', icon: FolderOpen, label: 'Credentials' },
  { path: '/issuer/credential-types', icon: FileType, label: 'Credential Types' },
  { path: '/issuer/templates', icon: Layout, label: 'Templates' },
  { path: '/issuer/requests', icon: Activity, label: 'Request Queue' },
  { path: '/issuer/notifications', icon: Bell, label: 'Notifications' },
  { path: '/issuer/settings', icon: Settings, label: 'Settings' },
  { path: '/issuer/support', icon: LifeBuoy, label: 'Support' },
];

export const IssuerLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [sidebarExpanded, setSidebarExpanded] = React.useState(true);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Overlay - Enhanced */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar - Mobile-first responsive */}
      <aside className={cn(
        "fixed lg:sticky lg:top-0 z-50 bg-white transition-all duration-300 flex flex-col border-r border-[#E2E6EA]",
        "h-screen overflow-y-auto",
        sidebarExpanded ? 'w-64 lg:w-72' : 'w-64 lg:w-20',
        sidebarOpen ? 'translate-x-0' : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Header - Responsive sizing */}
        <div className="p-4 xs:p-5 sm:p-6 border-b border-[#F0F2F5] flex items-center justify-between flex-shrink-0">
          {sidebarExpanded ? (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-[#E5F0FF] rounded-lg flex items-center justify-center border border-[#B3D4FF] shadow-sm">
                  <FileText size={22} className="text-[#0056D2]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base font-extrabold text-[#121A21]">Issuer</h1>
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
                <FileText size={20} className="text-[#0056D2]" />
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

        {/* Navigation - Responsive sizing */}
        <nav className="flex-1 p-3 xs:p-4 space-y-1.5 xs:space-y-1.5 overflow-y-auto">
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
                    ? 'bg-[#E5F0FF] text-[#0056D2] shadow-sm'
                    : 'text-[#5C6F84] hover:bg-[#F7F9FA] hover:text-[#121A21]',
                  !sidebarExpanded && "lg:justify-center lg:px-2"
                )}
                title={!sidebarExpanded ? item.label : undefined}
              >
                <Icon size={18} className={cn("flex-shrink-0", isActive ? "text-[#0056D2]" : "text-[#5C6F84]")} />
                {sidebarExpanded && <span className="text-sm font-bold tracking-tight truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer - Responsive sizing */}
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

      {/* Main Content - Mobile-first responsive */}
      <main className="flex-1 overflow-auto bg-[#F7F9FA]">
        {/* Mobile Header - Enhanced responsive */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-3 xs:px-4 py-2.5 xs:py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-slate-700 hover:bg-slate-100 h-9 w-9 xs:h-10 xs:w-10"
          >
            <Menu className="w-5 h-5 xs:w-6 xs:h-6" />
          </Button>
          <div className="flex items-center gap-2">
            <h1 className="text-sm xs:text-base sm:text-base font-semibold text-slate-900">Issuer Portal</h1>
            <span className="px-2 py-0.5 bg-violet-50 text-violet-600 text-xs font-semibold rounded border border-violet-200">
              ISSUER
            </span>
          </div>
          <div className="w-9 xs:w-10" />
        </div>
        <Outlet />
      </main>
    </div>
  );
};
