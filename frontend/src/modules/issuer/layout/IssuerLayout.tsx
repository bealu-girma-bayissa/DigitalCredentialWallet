import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  FolderOpen, 
  FileType, 
  Layout,
  Activity,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/core/auth/useAuth';
import { cn } from '@/shared/utils/cn';

const navItems = [
  { path: '/issuer/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/issuer/issue', icon: FileText, label: 'Issue Credential' },
  { path: '/issuer/credentials', icon: FolderOpen, label: 'Credentials' },
  { path: '/issuer/credential-types', icon: FileType, label: 'Credential Types' },
  { path: '/issuer/templates', icon: Layout, label: 'Templates' },
  { path: '/issuer/requests', icon: Activity, label: 'Request Queue' },
];

const footerItems = [
  { path: '/issuer/settings', icon: Settings, label: 'Settings' },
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
        "fixed lg:sticky lg:top-0 z-50 bg-gradient-to-b from-[#0A1628] to-[#0D1B2E] text-white transition-all duration-300 flex flex-col shadow-2xl",
        "h-screen overflow-y-auto",
        sidebarExpanded ? 'w-64 lg:w-72' : 'w-64 lg:w-20',
        sidebarOpen ? 'translate-x-0' : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Header - Responsive sizing */}
        <div className="p-4 xs:p-5 sm:p-6 border-b border-gray-800/50 flex items-center justify-between flex-shrink-0">
          {sidebarExpanded ? (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 xs:gap-2.5 sm:gap-3">
                <div className="h-11 w-11 xs:h-12 xs:w-12 sm:h-14 sm:w-14 bg-gradient-to-br from-[#1E2A5E] to-[#2A3F7E] rounded-xl flex items-center justify-center shadow-lg">
                  <FileText className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-base xs:text-lg sm:text-xl font-bold truncate">Issuer Portal</h1>
                  <p className="text-[10px] xs:text-xs sm:text-sm text-gray-400 truncate">{user?.email}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:hidden" />
          )}
          <div className="flex items-center gap-1 xs:gap-1.5 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="text-white hover:bg-gray-800/50 hidden lg:flex h-8 w-8 xs:h-9 xs:w-9"
            >
              <ChevronLeft className="w-4 h-4 xs:w-5 xs:h-5 transition-transform" style={{ transform: !sidebarExpanded ? 'rotate(180deg)' : 'none' }} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={closeSidebar}
              className="text-white hover:bg-gray-800/50 lg:hidden h-8 w-8 xs:h-9 xs:w-9"
            >
              <X className="w-4 h-4 xs:w-5 xs:h-5" />
            </Button>
          </div>
        </div>

        {/* Navigation - Responsive sizing */}
        <nav className="flex-1 p-3 xs:p-4 space-y-1.5 xs:space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={cn(
                  "flex items-center gap-3 xs:gap-3.5 sm:gap-4 px-3 xs:px-4 py-2.5 xs:py-3 sm:py-3.5 rounded-xl transition-all duration-200",
                  isActive
                    ? 'bg-gradient-to-r from-[#1E2A5E] to-[#2A3F7E] text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-800/50 hover:text-white',
                  !sidebarExpanded && "lg:justify-center lg:px-2"
                )}
                title={!sidebarExpanded ? item.label : undefined}
              >
                <Icon className="w-5 h-5 xs:w-5.5 xs:h-5.5 sm:w-6 sm:h-6 flex-shrink-0" />
                {sidebarExpanded && <span className="text-xs xs:text-sm sm:text-base font-medium truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer - Responsive sizing */}
        <div className="p-3 xs:p-4 border-t border-gray-800/50 space-y-1.5 xs:space-y-2 flex-shrink-0">
          {footerItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={cn(
                  "flex items-center gap-3 xs:gap-3.5 sm:gap-4 px-3 xs:px-4 py-2.5 xs:py-3 sm:py-3.5 rounded-xl transition-all duration-200",
                  isActive
                    ? 'bg-gradient-to-r from-[#1E2A5E] to-[#2A3F7E] text-white shadow-lg'
                    : 'text-gray-300 hover:bg-gray-800/50 hover:text-white',
                  !sidebarExpanded && "lg:justify-center lg:px-2"
                )}
                title={!sidebarExpanded ? item.label : undefined}
              >
                <Icon className="w-5 h-5 xs:w-5.5 xs:h-5.5 sm:w-6 sm:h-6 flex-shrink-0" />
                {sidebarExpanded && <span className="text-xs xs:text-sm sm:text-base font-medium truncate">{item.label}</span>}
              </Link>
            );
          })}
          
          <button
            onClick={handleLogout}
            className={cn(
              "w-full flex items-center gap-3 xs:gap-3.5 sm:gap-4 px-3 xs:px-4 py-2.5 xs:py-3 sm:py-3.5 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200",
              !sidebarExpanded && "lg:justify-center lg:px-2"
            )}
            title={!sidebarExpanded ? "Logout" : undefined}
          >
            <LogOut className="w-5 h-5 xs:w-5.5 xs:h-5.5 sm:w-6 sm:h-6 flex-shrink-0" />
            {sidebarExpanded && <span className="text-xs xs:text-sm sm:text-base font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content - Mobile-first responsive */}
      <main className="flex-1 overflow-auto">
        {/* Mobile Header - Enhanced responsive */}
        <div className="lg:hidden bg-white border-b border-gray-200 px-3 xs:px-4 py-2.5 xs:py-3 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-gray-700 h-9 w-9 xs:h-10 xs:w-10"
          >
            <Menu className="w-5 h-5 xs:w-6 xs:h-6" />
          </Button>
          <h1 className="text-sm xs:text-base sm:text-lg font-semibold text-gray-900">Issuer Portal</h1>
          <div className="w-9 xs:w-10" />
        </div>
        <Outlet />
      </main>
    </div>
  );
};
