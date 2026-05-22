import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/providers/AuthProvider';
import { useDashboard } from '@/modules/issuer/features/dashboard/dashboard.hook';
import { useIssuerProfile, useSignatories } from '@/modules/issuer/features/profile';
import { NotificationCenter } from '@/modules/issuer/features/notifications/components/NotificationCenter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader } from '@/shared/components/Loader';
import { ProfileCard, SignatoryList, AddSignatoryDialog } from '@/modules/issuer/features/profile/components';
import { 
  FileText, 
  CheckCircle, 
  XCircle, 
  Plus,
  Activity,
  BarChart3,
  Layers,
  ArrowRight,
  FileCheck,
  TrendingUp,
  Shield,
  Users,
  Clock,
  Zap,
  Award,
  AlertCircle,
  ChevronRight,
  Fingerprint,
  ShieldCheck,
  History,
  Globe,
  Lock,
  Settings,
} from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export function IssuerDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { stats, isLoading, error } = useDashboard(user?.organization_id ? String(user.organization_id) : undefined);
  const { data: profile } = useIssuerProfile();
  const { data: signatories } = useSignatories();
  const [isAddSignatoryOpen, setIsAddSignatoryOpen] = useState(false);
  const [greeting, setGreeting] = useState('Welcome back');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  if (isLoading) return (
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

  if (error) return (
    <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center p-6">
       <div className="max-w-md w-full bg-white border border-[#E2DDD4] rounded-2xl p-8 text-center space-y-6 shadow-lg">
                   <div className="h-20 w-20 rounded-full bg-rose-50 flex items-center justify-center mx-auto text-rose-500">
            <AlertCircle size={40} />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[#1A2820]">Unable to Load Dashboard</h2>
            <p className="text-[#7A8580] text-sm">{error}</p>
          </div>
          <Button 
            onClick={() => window.location.reload()}
            className="w-full h-12 bg-[#D4A953] hover:bg-[#C49A45] text-white rounded-xl font-semibold"
          >
            Try Again
          </Button>
       </div>
    </div>
  );

  if (!stats) return null;

  const statCards = [
    { label: 'Total Issued', value: stats.totalCredentials || 0, icon: Award, accent: 'bg-[#D4A953]/10 text-[#D4A953] border border-[#D4A953]/20', trend: '+12% Velocity' },
    { label: 'Active Credentials', value: stats.activeCredentials || 0, icon: ShieldCheck, accent: 'bg-[#1A3A2A]/10 text-[#1A3A2A] border border-[#1A3A2A]/20', trend: 'Secure' },
    { label: 'Revoked Assets', value: stats.revokedCredentials || 0, icon: XCircle, accent: 'bg-rose-500/10 text-rose-500 border border-rose-500/20', trend: null },
    { label: 'Pending Requests', value: stats.pendingRequests || 0, icon: Clock, accent: 'bg-amber-500/10 text-amber-500 border border-amber-500/20', trend: 'Needs review' },
  ];

  const quickActions = [
    { label: 'Issue Credential', desc: 'Create and issue new verifiable credentials', icon: Plus, path: '/issuer/issue', primary: true },
    { label: 'View Requests', desc: `${stats.pendingRequests || 0} requests awaiting review`, icon: Clock, path: '/issuer/requests', primary: false },
    { label: 'Credentials', desc: 'Browse all issued credentials', icon: FileText, path: '/issuer/credentials', primary: false },
    { label: 'Templates', desc: 'Manage credential blueprints', icon: Layers, path: '/issuer/templates', primary: false },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F0] pb-16 font-poppins text-[#1A2820]">
      
      {/* Hero Header — standard Light styled layout */}
      <div className="relative bg-white border-b border-[#E2DDD4] overflow-hidden">
        {/* Background decorative pattern */}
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
                  <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Authorized Issuer Node</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                  <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">System Online</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[#D4A953] text-xs font-bold uppercase tracking-widest leading-none">{greeting}</p>
                <h1 className="text-3xl lg:text-4xl font-extrabold text-[#1A2820] tracking-tight">
                  {user?.organization?.name || 'Issuer Dashboard'}
                </h1>
                <p className="text-[#7A8580] text-sm lg:text-base font-medium leading-relaxed max-w-xl">
                  Unified command center for credentials, blueprints, and identity verification. 
                  Mint and secure verifiable documents with total cryptographic trust.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <Button 
                  onClick={() => navigate('/issuer/issue')}
                  className="h-11 px-6 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm shadow-md transition-all hover:scale-[1.02] active:scale-95 group"
                >
                  <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" />
                  Mint New Credential
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate('/issuer/requests')}
                  className="h-11 px-6 rounded-xl border-[#E2DDD4] bg-[#FAFAF7] hover:bg-[#F5F0E8] text-[#1A2820] font-bold text-sm shadow-sm transition-all"
                >
                  <Clock className="w-4 h-4 mr-2 text-[#D4A953]" />
                  Awaiting Review: {stats.pendingRequests || 0}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 -mt-6 relative z-10 space-y-8">
        
        {/* Stats Cards — Elevated */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((item, idx) => (
            <div 
              key={idx} 
              className="bg-white border border-[#E2DDD4] rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-[#D4A953]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-bl-full" />
              
              <div className="flex items-center justify-between mb-6">
                <div className={cn("h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110", item.accent)}>
                  <item.icon size={22} className="stroke-[2.25]" />
                </div>
                {item.trend && (
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border font-poppins",
                    idx === 0 && "bg-[#D4A953]/10 text-[#D4A953] border-[#D4A953]/25",
                    idx === 1 && "bg-[#1A3A2A]/10 text-[#1A3A2A] border-[#1A3A2A]/25",
                    idx === 3 && "bg-amber-500/10 text-amber-600 border-amber-500/20"
                  )}>
                    {item.trend}
                  </span>
                )}
              </div>
              
              <div className="space-y-1 font-poppins">
                <p className="text-4xl font-extrabold text-[#1A2820] tracking-tight">{item.value}</p>
                <p className="text-[11px] font-bold text-[#7A8580] uppercase tracking-wider mt-0.5">{item.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left: Operations */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Quick Actions */}
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4 border-b border-[#E2DDD4] pb-2">
                <h2 className="text-xs font-bold text-[#1A2820] uppercase tracking-widest flex items-center gap-2 font-poppins">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D4A953]" />
                  Quick Actions
                </h2>
                <span className="text-[10px] font-bold text-[#7A8580] uppercase tracking-widest bg-[#E2DDD4]/40 px-2 py-0.5 rounded-md font-poppins">{quickActions.length} Available</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {quickActions.map((action, i) => (
                  <button
                    key={i}
                    onClick={() => navigate(action.path)}
                    className={cn(
                      "relative rounded-2xl p-6 text-left transition-all duration-300 group overflow-hidden border",
                      action.primary 
                        ? "bg-gradient-to-br from-[#1A3A2A] to-[#234A38] border-transparent text-white hover:shadow-xl hover:-translate-y-1" 
                        : "bg-white border-[#E2DDD4] hover:border-[#D4A953]/40 hover:shadow-lg hover:-translate-y-1"
                    )}
                  >
                    <div className={cn(
                      "h-12 w-12 rounded-full flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110",
                      action.primary 
                        ? "bg-[#D4A953]/20 text-[#D4A953] border border-[#D4A953]/25" 
                        : "bg-[#D4A953]/10 text-[#D4A953] border border-[#D4A953]/20"
                    )}>
                      <action.icon size={22} className="stroke-[2]" />
                    </div>
                    <p className={cn("text-base font-bold tracking-tight font-poppins", action.primary ? "text-white" : "text-[#1A2820]")}>{action.label}</p>
                    <p className={cn("text-xs mt-1.5 leading-relaxed font-medium", action.primary ? "text-white/60" : "text-[#7A8580]")}>{action.desc}</p>
                    <ChevronRight className={cn(
                      "absolute top-6 right-6 w-4 h-4 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1 duration-300",
                      action.primary ? "text-[#D4A953]" : "text-[#D4A953]"
                    )} />
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4 border-b border-[#E2DDD4] pb-2">
                <h2 className="text-xs font-bold text-[#1A2820] uppercase tracking-widest flex items-center gap-2 font-poppins">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D4A953]" />
                  Recent Activity
                </h2>
                <button 
                  onClick={() => navigate('/issuer/credentials')}
                  className="text-[10px] font-bold text-[#D4A953] uppercase tracking-widest hover:text-[#C49A45] transition-colors flex items-center gap-1 font-poppins"
                >
                  View All <ChevronRight size={12} />
                </button>
              </div>
              <Card className="bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-sm">
                <CardContent className="p-0">
                  {stats.recentActivity && stats.recentActivity.length > 0 ? (
                    stats.recentActivity.slice(0, 5).map((activity: any, i: number) => (
                      <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-[#F5F0E8] last:border-b-0 hover:bg-[#FAFAF7] transition-colors">
                        <div className={cn(
                          "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 border",
                          activity.type === 'issued' && "bg-[#1A3A2A]/10 text-[#1A3A2A] border-[#1A3A2A]/20",
                          activity.type === 'revoked' && "bg-rose-500/10 text-rose-500 border-rose-500/20",
                          activity.type === 'request_approved' && "bg-[#D4A953]/15 text-[#D4A953] border-[#D4A953]/25",
                          !['issued', 'revoked', 'request_approved'].includes(activity.type) && "bg-[#FAFAF7] text-[#7A8580] border-[#E2DDD4]"
                        )}>
                          {activity.type === 'issued' && <CheckCircle size={16} />}
                          {activity.type === 'revoked' && <XCircle size={16} />}
                          {activity.type === 'request_approved' && <FileCheck size={16} />}
                          {!['issued', 'revoked', 'request_approved'].includes(activity.type) && <Activity size={16} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-[#1A2820] truncate font-poppins">{activity.description}</p>
                          <p className="text-[10px] font-bold text-[#7A8580] mt-0.5 uppercase tracking-wider font-mono">{activity.timestamp}</p>
                        </div>
                        <ChevronRight size={14} className="text-[#E2DDD4] flex-shrink-0" />
                      </div>
                    ))
                  ) : (
                    <div className="py-12 text-center">
                      <div className="h-14 w-14 rounded-full bg-[#FAFAF7] border border-[#E2DDD4] flex items-center justify-center mx-auto mb-3 shadow-inner">
                        <History size={24} className="text-[#D4A953]" />
                      </div>
                      <p className="text-sm font-bold text-[#1A2820] uppercase tracking-wider font-poppins">No Activity Yet</p>
                      <p className="text-xs text-[#7A8580] mt-1 font-medium">Your recent actions will appear here</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right: Profile & Info */}
          <div className="space-y-6">
            
            {/* Notifications */}
            <Card className="bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-sm">
              <NotificationCenter />
            </Card>

            {/* Organization Info */}
            <Card className="bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-sm">
              <CardHeader className="p-5 border-b border-[#E2DDD4] bg-[#FAFAF7]">
                <CardTitle className="text-xs font-bold text-[#7A8580] flex items-center gap-2 uppercase tracking-widest font-poppins">
                  <Shield className="w-4 h-4 text-[#D4A953]" />
                  Organization
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-[#FAFAF7] border border-[#E2DDD4] flex items-center justify-center text-[#D4A953] shadow-inner">
                    <Globe size={22} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-bold text-[#1A2820] truncate font-poppins">{user?.organization?.name || 'Your Organization'}</p>
                    <Badge className="bg-[#D4A953]/10 text-[#D4A953] border border-[#D4A953]/20 text-[10px] font-bold px-2 py-0 uppercase tracking-wider font-poppins">
                      {user?.role || 'Issuer'}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-3 pt-3 border-t border-[#E2DDD4]/60">
                  {[
                    { label: 'Status', value: 'Active', icon: ShieldCheck, valueColor: 'text-[#1A3A2A]' },
                    { label: 'Signatories', value: signatories?.length || 0, icon: Users, valueColor: 'text-[#1A2820]' },
                  ].map((info, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <info.icon size={14} className="text-[#D4A953]" />
                        <span className="text-xs font-semibold text-[#7A8580] font-poppins">{info.label}</span>
                      </div>
                      <span className={cn("text-sm font-bold font-poppins", info.valueColor)}>{info.value}</span>
                    </div>
                  ))}
                </div>
                <Button 
                  onClick={() => navigate('/issuer/settings')}
                  variant="outline"
                  className="w-full h-11 rounded-xl border-[#E2DDD4] text-[#4A5351] hover:border-[#D4A953]/40 hover:text-[#D4A953] hover:bg-[#FAFAF7] font-semibold text-sm transition-all"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <AddSignatoryDialog open={isAddSignatoryOpen} onOpenChange={setIsAddSignatoryOpen} />
    </div>
  );
}