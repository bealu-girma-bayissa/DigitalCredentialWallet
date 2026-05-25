import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShieldCheck, 
  History,
  ClipboardList,
  BarChart3,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  User,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/app/providers/AuthProvider';
import { cn } from '@/shared/utils/cn';

const navItems = [
  { path: '/verifier/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/verifier/verify', icon: ShieldCheck, label: 'Verify Credential' },
  { path: '/verifier/requests', icon: ClipboardList, label: 'Requests' },
  { path: '/verifier/history', icon: History, label: 'History' },
  { path: '/verifier/analytics', icon: BarChart3, label: 'Analytics' },
];

export const VerifierLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [sidebarExpanded, setSidebarExpanded] = React.useState(true);
  const [profileOpen, setProfileOpen] = React.useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const closeSidebar = () => setSidebarOpen(false);
  const displayName = user?.name || user?.email?.split('@')[0] || 'Verifier';

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar — Dark Green */}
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
                <div className="h-10 w-10 bg-[#D4A953]/15 rounded-full flex items-center justify-center border border-[#D4A953]/30 shadow-sm">
                  <ShieldCheck size={22} className="text-[#D4A953]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base font-extrabold text-white whitespace-nowrap">Verifier Portal</h1>
                    <span className="px-1.5 py-0.5 bg-[#D4A953]/15 text-[#D4A953] text-[9px] font-bold rounded border border-[#D4A953]/30">
                      VERIFIER
                    </span>
                  </div>
                  <p className="text-[10px] font-medium text-white/50 truncate">{user?.email}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center w-full">
              <div className="h-10 w-10 bg-[#D4A953]/15 rounded-full flex items-center justify-center border border-[#D4A953]/30 shadow-sm">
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

        {/* Navigation — core items, NO logout */}
        <nav className="flex-1 p-3 xs:p-4 space-y-1.5 xs:space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/verifier/history'
                ? location.pathname.startsWith('/verifier/history')
                : location.pathname === item.path;
            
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
                {isActive && sidebarExpanded && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-[#D4A953] animate-pulse" />
                )}
              </Link>
            );
          })}
        </nav>
        {/* No footer — no logout in sidebar */}
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-auto bg-[#F7F5F0] min-h-screen">
        {/* Desktop Top Bar — profile, logout, notifications top-right */}
        <div className="hidden lg:flex items-center justify-end gap-4 px-8 py-3 bg-white/80 backdrop-blur-sm border-b border-[#E2DDD4] sticky top-0 z-30">
          <div className="flex items-center gap-2 text-[#7A8580] text-xs font-medium">
            <ShieldCheck size={14} className="text-[#1A3A2A]" />
            <span>Verification Node</span>
          </div>
          <div className="h-4 w-px bg-[#E2DDD4]" />
          
          {/* Notification Bell */}
          <button
            onClick={() => navigate('/verifier/notifications')}
            className="relative p-2 rounded-lg hover:bg-[#FAFAF7] transition-colors"
            title="Notifications"
          >
            <Bell size={18} className="text-[#7A8580] hover:text-[#1A2820]" />
          </button>
          
          <div className="h-4 w-px bg-[#E2DDD4]" />
          
          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-[#FAFAF7] transition-colors group"
            >
              <div className="h-7 w-7 rounded-full bg-[#D4A953]/20 flex items-center justify-center border border-[#D4A953]/30">
                <User size={14} className="text-[#D4A953]" />
              </div>
              <span className="text-sm font-bold text-[#1A2820] truncate max-w-[120px]">{displayName}</span>
              <ChevronDown size={14} className="text-[#7A8580] group-hover:text-[#1A2820] transition-colors" />
            </button>
            
            {profileOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-64 bg-white border border-[#E2DDD4] rounded-2xl shadow-xl z-20 overflow-hidden">
                  <div className="p-5 border-b border-[#E2DDD4] bg-[#FAFAF7]">
                    <p className="text-sm font-bold text-[#1A2820]">{displayName}</p>
                    <p className="text-xs text-[#7A8580] mt-0.5 truncate">{user?.email}</p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="px-2 py-0.5 bg-[#D4A953]/15 text-[#D4A953] text-[9px] font-bold rounded border border-[#D4A953]/30">VERIFIER</span>
                      <span className="px-2 py-0.5 bg-[#1A3A2A]/10 text-[#1A3A2A] text-[9px] font-bold rounded border border-[#1A3A2A]/20">ACTIVE</span>
                    </div>
                  </div>
                  <div className="p-2 space-y-1">
                    <button
                      onClick={() => { navigate('/verifier/settings'); setProfileOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-[#1A2820] hover:bg-[#FAFAF7] transition-colors"
                    >
                      <Settings size={16} className="text-[#D4A953]" />
                      Settings
                    </button>
                    <button
                      onClick={() => { handleLogout(); setProfileOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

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
            <ShieldCheck size={16} className="text-[#D4A953]" />
            <h1 className="text-sm xs:text-base font-semibold text-white">Verifier Portal</h1>
            <span className="px-2 py-0.5 bg-[#D4A953]/15 text-[#D4A953] text-xs font-semibold rounded border border-[#D4A953]/30">
              VERIFIER
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/verifier/notifications')}
              className="text-white/70 hover:text-white/90 transition-colors"
              title="Notifications"
            >
              <Bell size={18} />
            </button>
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="text-white/70 hover:text-white/90 transition-colors"
                title="Profile"
              >
                <User size={20} />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-[#E2DDD4] rounded-2xl shadow-xl z-20 overflow-hidden">
                  <div className="p-4 border-b border-[#E2DDD4] bg-[#FAFAF7]">
                    <p className="text-sm font-bold text-[#1A2820]">{displayName}</p>
                    <p className="text-xs text-[#7A8580] mt-0.5 truncate">{user?.email}</p>
                  </div>
                  <div className="p-2 space-y-1">
                    <button onClick={() => { navigate('/verifier/settings'); setProfileOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-[#1A2820] hover:bg-[#FAFAF7] transition-colors">
                      <Settings size={16} className="text-[#D4A953]" />
                      Settings
                    </button>
                    <button onClick={() => { handleLogout(); setProfileOpen(false); }} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-colors">
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
};