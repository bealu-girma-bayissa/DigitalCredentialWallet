import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  RefreshCw,
  ArrowRight,
  TrendingUp,
  BarChart3,
  Settings,
  Activity,
  ChevronRight,
  Globe,
  ClipboardList,
} from 'lucide-react';
import { useDashboard } from '@/modules/verifier/features/dashboard/dashboard.hook';
import { useVerifierProfile } from '@/modules/verifier/features/profile';
import { ProfileCard } from '@/modules/verifier/features/profile/components';
import { Loader } from '@/shared/components/Loader';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/shared/utils/cn';

export function VerifierDashboardPage() {
  const navigate = useNavigate();
  const { stats, isLoading, reload } = useDashboard();
  const { data: profile } = useVerifierProfile();

  const statCards = [
    {
      title: 'Total Verifications',
      value: stats?.total || 0,
      icon: ShieldCheck,
      accent: 'bg-[#D4A953]/10 text-[#D4A953] border border-[#D4A953]/20',
    },
    {
      title: 'Successful',
      value: stats?.success || 0,
      icon: CheckCircle2,
      accent: 'bg-[#1A3A2A]/10 text-[#1A3A2A] border border-[#1A3A2A]/20',
    },
    {
      title: 'Failed',
      value: stats?.failure || 0,
      icon: XCircle,
      accent: 'bg-rose-500/10 text-rose-500 border border-rose-500/20',
    },
    {
      title: 'Processing',
      value: stats?.processing || 0,
      icon: Clock,
      accent: 'bg-amber-500/10 text-amber-500 border border-amber-500/20',
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <ShieldCheck className="w-8 h-8 text-[#D4A953] animate-pulse" />
            </div>
          </div>
          <p className="text-[#7A8580] font-bold text-xs uppercase tracking-widest animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] pb-16 font-poppins text-[#1A2820]">
      
      {/* Hero Header */}
      <div className="relative bg-white border-b border-[#E2DDD4] overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none rotate-12">
          <ShieldCheck size={280} className="text-[#D4A953]" />
        </div>
        <div className="absolute bottom-0 left-10 p-4 opacity-[0.02] pointer-events-none -rotate-12">
          <Globe size={180} className="text-[#D4A953]" />
        </div>

        <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10 pt-12 pb-16">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-6 max-w-3xl flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4A953]" />
                  <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Verification Node</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                  <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">System Online</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[#D4A953] text-xs font-bold uppercase tracking-widest leading-none">Verifier Dashboard</p>
                <h1 className="text-3xl lg:text-4xl font-extrabold text-[#1A2820] tracking-tight">
                  Credential Verification
                </h1>
                <p className="text-[#7A8580] text-sm lg:text-base font-medium leading-relaxed max-w-xl">
                  Verify, validate, and track credential authenticity with cryptographic trust.
                  Monitor verification activity in real-time.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <Button 
                  onClick={() => navigate('/verifier/verify')}
                  className="h-11 px-6 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm shadow-md transition-all hover:scale-[1.02] active:scale-95 group"
                >
                  <ShieldCheck className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform duration-300" />
                  Verify Credential
                </Button>
                <Button 
                  variant="outline"
                  onClick={reload}
                  className="h-11 px-6 rounded-xl border-[#E2DDD4] bg-[#FAFAF7] hover:bg-[#F5F0E8] text-[#1A2820] font-bold text-sm shadow-sm transition-all"
                >
                  <RefreshCw className="w-4 h-4 mr-2 text-[#D4A953]" />
                  Refresh
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 -mt-6 relative z-10 space-y-8">
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <div 
                key={stat.title}
                className="bg-white border border-[#E2DDD4] rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-[#D4A953]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-bl-full" />
                
                <div className="flex items-center justify-between mb-6">
                  <div className={cn("h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110", stat.accent)}>
                    <Icon size={22} className="stroke-[2.25]" />
                  </div>
                </div>
                
                <div className="space-y-1 font-poppins">
                  <p className="text-4xl font-extrabold text-[#1A2820] tracking-tight">{stat.value}</p>
                  <p className="text-[11px] font-bold text-[#7A8580] uppercase tracking-wider mt-0.5">{stat.title}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left: Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Success Rate Card */}
            <Card className="bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-sm">
              <CardHeader className="p-5 border-b border-[#E2DDD4] bg-[#FAFAF7]">
                <CardTitle className="text-xs font-bold text-[#7A8580] flex items-center gap-2 uppercase tracking-widest font-poppins">
                  <TrendingUp className="w-4 h-4 text-[#D4A953]" />
                  Success Rate
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-4xl font-extrabold text-[#1A2820] tracking-tight">{stats?.success_rate || 0}%</p>
                    <p className="text-[11px] font-bold text-[#7A8580] uppercase tracking-wider mt-1">
                      {stats?.success || 0} successful out of {stats?.total || 0} total
                    </p>
                  </div>
                  <div className="w-32 h-32 flex items-center justify-center">
                    <div className="relative w-24 h-24">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="45"
                          fill="none"
                          stroke="#E2DDD4"
                          strokeWidth="8"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="45"
                          fill="none"
                          stroke="#D4A953"
                          strokeWidth="8"
                          strokeDasharray={`${(stats?.success_rate || 0) * 2.83} 283`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-lg font-bold text-[#1A2820]">{stats?.success_rate || 0}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4 border-b border-[#E2DDD4] pb-2">
                <h2 className="text-xs font-bold text-[#1A2820] uppercase tracking-widest flex items-center gap-2 font-poppins">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D4A953]" />
                  Quick Actions
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => navigate('/verifier/requests')}
                  className="relative rounded-2xl p-6 text-left transition-all duration-300 group overflow-hidden border bg-white border-[#E2DDD4] hover:border-[#D4A953]/40 hover:shadow-lg hover:-translate-y-1"
                >
                  <div className="h-12 w-12 rounded-full flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 bg-[#1A3A2A]/10 text-[#1A3A2A] border border-[#1A3A2A]/20">
                    <ClipboardList size={22} className="stroke-[2]" />
                  </div>
                  <p className="text-base font-bold tracking-tight font-poppins text-[#1A2820]">Verification Requests</p>
                  <p className="text-xs mt-1.5 leading-relaxed font-medium text-[#7A8580]">Create and share holder requests</p>
                  <ChevronRight className="absolute top-6 right-6 w-4 h-4 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1 duration-300 text-[#D4A953]" />
                </button>

                <button
                  onClick={() => navigate('/verifier/verify')}
                  className="relative rounded-2xl p-6 text-left transition-all duration-300 group overflow-hidden border bg-white border-[#E2DDD4] hover:border-[#D4A953]/40 hover:shadow-lg hover:-translate-y-1"
                >
                  <div className="h-12 w-12 rounded-full flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 bg-[#D4A953]/10 text-[#D4A953] border border-[#D4A953]/20">
                    <ShieldCheck size={22} className="stroke-[2]" />
                  </div>
                  <p className="text-base font-bold tracking-tight font-poppins text-[#1A2820]">Verify Credential</p>
                  <p className="text-xs mt-1.5 leading-relaxed font-medium text-[#7A8580]">Scan QR or enter credential link</p>
                  <ChevronRight className="absolute top-6 right-6 w-4 h-4 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1 duration-300 text-[#D4A953]" />
                </button>

                <button
                  onClick={() => navigate('/verifier/history')}
                  className="relative rounded-2xl p-6 text-left transition-all duration-300 group overflow-hidden border bg-white border-[#E2DDD4] hover:border-[#D4A953]/40 hover:shadow-lg hover:-translate-y-1"
                >
                  <div className="h-12 w-12 rounded-full flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 bg-[#D4A953]/10 text-[#D4A953] border border-[#D4A953]/20">
                    <BarChart3 size={22} className="stroke-[2]" />
                  </div>
                  <p className="text-base font-bold tracking-tight font-poppins text-[#1A2820]">View History</p>
                  <p className="text-xs mt-1.5 leading-relaxed font-medium text-[#7A8580]">Browse past verification records</p>
                  <ChevronRight className="absolute top-6 right-6 w-4 h-4 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1 duration-300 text-[#D4A953]" />
                </button>

                <button
                  onClick={() => navigate('/verifier/analytics')}
                  className="relative rounded-2xl p-6 text-left transition-all duration-300 group overflow-hidden border bg-white border-[#E2DDD4] hover:border-[#D4A953]/40 hover:shadow-lg hover:-translate-y-1 sm:col-span-2"
                >
                  <div className="h-12 w-12 rounded-full flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 bg-[#1A3A2A]/10 text-[#1A3A2A] border border-[#1A3A2A]/20">
                    <TrendingUp size={22} className="stroke-[2]" />
                  </div>
                  <p className="text-base font-bold tracking-tight font-poppins text-[#1A2820]">Analytics</p>
                  <p className="text-xs mt-1.5 leading-relaxed font-medium text-[#7A8580]">Trends, success rates, and exports</p>
                  <ChevronRight className="absolute top-6 right-6 w-4 h-4 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1 duration-300 text-[#D4A953]" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Sidebar */}
          <div className="space-y-6">
            
            {/* Today's Activity */}
            <Card className="bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-sm">
              <CardHeader className="p-5 border-b border-[#E2DDD4] bg-[#FAFAF7]">
                <CardTitle className="text-xs font-bold text-[#7A8580] flex items-center gap-2 uppercase tracking-widest font-poppins">
                  <Activity className="w-4 h-4 text-[#D4A953]" />
                  Today's Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-[#1A3A2A]/10 text-[#1A3A2A] flex items-center justify-center">
                      <CheckCircle2 size={14} />
                    </div>
                    <span className="text-xs font-semibold text-[#7A8580] font-poppins">Verified</span>
                  </div>
                  <span className="text-sm font-bold text-[#1A2820] font-poppins">{stats?.today_success || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center">
                      <XCircle size={14} />
                    </div>
                    <span className="text-xs font-semibold text-[#7A8580] font-poppins">Failed</span>
                  </div>
                  <span className="text-sm font-bold text-[#1A2820] font-poppins">{stats?.today_failure || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center">
                      <Clock size={14} />
                    </div>
                    <span className="text-xs font-semibold text-[#7A8580] font-poppins">Pending</span>
                  </div>
                  <span className="text-sm font-bold text-[#1A2820] font-poppins">{stats?.today_processing || 0}</span>
                </div>
              </CardContent>
            </Card>

            {/* Portal shortcuts */}
            <Card className="bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-sm">
              <CardHeader className="p-5 border-b border-[#E2DDD4] bg-[#FAFAF7]">
                <CardTitle className="text-xs font-bold text-[#7A8580] flex items-center gap-2 uppercase tracking-widest font-poppins">
                  <Activity className="w-4 h-4 text-[#D4A953]" />
                  Portal shortcuts
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-3">
                <button
                  type="button"
                  onClick={() => navigate('/verifier/requests')}
                  className="w-full text-left text-sm font-bold text-[#1A2820] hover:text-[#D4A953] transition-colors"
                >
                  Manage verification requests →
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/verifier/analytics')}
                  className="w-full text-left text-sm font-bold text-[#1A2820] hover:text-[#D4A953] transition-colors"
                >
                  Open analytics dashboard →
                </button>
              </CardContent>
            </Card>

            {/* Quick Settings Card */}
            <Card className="bg-gradient-to-br from-[#1A3A2A] to-[#234A38] border-transparent rounded-2xl overflow-hidden shadow-sm">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-bold text-[#D4A953] uppercase tracking-widest mb-2 font-poppins">Quick Actions</p>
                    <Button
                      onClick={() => navigate('/verifier/settings')}
                      className="w-full h-11 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm shadow-md transition-all gap-2"
                    >
                      <Settings className="w-4 h-4" />
                      Manage Settings
                    </Button>
                  </div>
                  <div className="pt-4 border-t border-white/10">
                    <p className="text-xs font-bold text-[#D4A953] uppercase tracking-widest mb-2 font-poppins">Need Help?</p>
                    <p className="text-[11px] text-white/60 font-medium font-poppins leading-relaxed">
                      Visit our documentation or contact support for assistance with API integration.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Profile Section */}
        {profile && (
          <div className="mt-8">
            <ProfileCard profile={profile} onEdit={() => navigate('/verifier/settings')} />
          </div>
        )}
      </div>
    </div>
  );
}