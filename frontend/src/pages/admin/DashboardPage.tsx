import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Building2, 
  Users, 
  FileCheck, 
  ShieldCheck, 
  ArrowRight,
  Activity,
  Search,
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  BarChart3,
  History,
  Globe,
  ChevronRight,
} from 'lucide-react';
import { useDashboardStats } from '@/modules/admin/features/dashboard';
import { Loader } from '@/shared/components/Loader';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/shared/utils/cn';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();

  if (statsLoading) return (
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

  const summaryCards = [
    { label: 'Organizations', value: stats?.issuers || 0, icon: Building2, path: '/admin/organizations', sub: 'registered entities', accent: 'bg-[#D4A953]/10 text-[#D4A953] border border-[#D4A953]/20' },
    { label: 'Credentials', value: stats?.credentials?.total || 0, active: stats?.credentials?.active || 0, icon: FileCheck, path: '/admin/organizations', sub: 'issued documents', accent: 'bg-[#1A3A2A]/10 text-[#1A3A2A] border border-[#1A3A2A]/20' },
    { label: 'Verifications', value: stats?.verifications?.total || 0, week: stats?.verifications?.last_week || 0, icon: Activity, path: '/admin/organizations', sub: 'verified', accent: 'bg-amber-500/10 text-amber-500 border border-amber-500/20' },
    { label: 'Users', value: stats?.users?.total || 0, active: stats?.users?.active || 0, icon: Users, path: '/admin/users', sub: 'registered users', accent: 'bg-[#D4A953]/10 text-[#D4A953] border border-[#D4A953]/20' },
  ];

  const quickActions = [
    { label: 'Organizations', desc: 'Review and manage organizations', icon: Building2, path: '/admin/organizations' },
    { label: 'Accreditations', desc: 'Manage DIDs and trust registry', icon: ShieldCheck, path: '/admin/organizations' },
    { label: 'Audit Logs', desc: 'Track system activities', icon: History, path: '/admin/audit' },
    { label: 'Reports', desc: 'View platform analytics', icon: BarChart3, path: '/admin/reports' },
  ];

  const activityItems = [
    { label: 'Active Credentials', count: stats?.credentials?.active || 0, status: 'active', icon: CheckCircle, accent: 'text-[#1A3A2A] bg-[#1A3A2A]/10' },
    { label: 'Expired Credentials', count: stats?.credentials?.expired || 0, status: 'expired', icon: Clock, accent: 'text-amber-500 bg-amber-500/10' },
    { label: 'Revoked Credentials', count: stats?.credentials?.revoked || 0, status: 'revoked', icon: XCircle, accent: 'text-rose-500 bg-rose-500/10' },
    { label: 'Active Users', count: stats?.users?.active || 0, status: 'active', icon: Users, accent: 'text-[#D4A953] bg-[#D4A953]/10' },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F0] pb-12 font-poppins text-[#1A2820]">
      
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
                  <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Admin Console</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                  <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">System Online</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[#D4A953] text-xs font-bold uppercase tracking-widest leading-none">Admin Dashboard</p>
                <h1 className="text-3xl lg:text-4xl font-extrabold text-[#1A2820] tracking-tight">
                  Platform Overview
                </h1>
                <p className="text-[#7A8580] text-sm lg:text-base font-medium leading-relaxed max-w-xl">
                  Central command for organizations, credentials, verifications, and system governance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 -mt-6 relative z-10 space-y-8">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {summaryCards.map((item, i) => (
            <button
              key={i}
              onClick={() => navigate(item.path || '/admin')}
              className="bg-white border border-[#E2DDD4] rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden text-left"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-[#D4A953]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-bl-full" />
              
              <div className="flex items-center justify-between mb-6">
                <div className={cn("h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110", item.accent)}>
                  <item.icon size={22} className="stroke-[2.25]" />
                </div>
                <ArrowRight className="w-4 h-4 text-[#E2DDD4] group-hover:text-[#D4A953] transition-colors" />
              </div>
              
              <div className="space-y-1 font-poppins">
                <p className="text-4xl font-extrabold text-[#1A2820] tracking-tight">{item.value}</p>
                <p className="text-[11px] font-bold text-[#7A8580] uppercase tracking-wider mt-0.5">{item.label}</p>
                <p className="text-[10px] text-[#7A8580] mt-0.5 font-medium">{item.sub}</p>
              </div>
              
              {(item.active > 0 || item.week > 0) && (
                <div className="flex gap-3 mt-3 text-[10px] font-bold uppercase tracking-wider">
                  {item.active > 0 && <span className="text-[#1A3A2A]">{item.active} active</span>}
                  {item.week > 0 && <span className="text-[#D4A953]">+{item.week} this week</span>}
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Quick Actions + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Quick Actions */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between mb-4 border-b border-[#E2DDD4] pb-2">
              <h2 className="text-xs font-bold text-[#1A2820] uppercase tracking-widest flex items-center gap-2 font-poppins">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D4A953]" />
                Quick Actions
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {quickActions.map((action, i) => (
                <button
                  key={i}
                  onClick={() => navigate(action.path)}
                  className="relative rounded-2xl p-6 text-left transition-all duration-300 group overflow-hidden border bg-white border-[#E2DDD4] hover:border-[#D4A953]/40 hover:shadow-lg hover:-translate-y-1"
                >
                  <div className="h-12 w-12 rounded-full flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 bg-[#D4A953]/10 text-[#D4A953] border border-[#D4A953]/20">
                    <action.icon size={22} className="stroke-[2]" />
                  </div>
                  <p className="text-base font-bold tracking-tight font-poppins text-[#1A2820]">{action.label}</p>
                  <p className="text-xs mt-1.5 leading-relaxed font-medium text-[#7A8580]">{action.desc}</p>
                  <ChevronRight className="absolute top-6 right-6 w-4 h-4 opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1 duration-300 text-[#D4A953]" />
                </button>
              ))}
            </div>
          </div>

          {/* Activity Summary */}
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-4 border-b border-[#E2DDD4] pb-2">
              <h2 className="text-xs font-bold text-[#1A2820] uppercase tracking-widest flex items-center gap-2 font-poppins">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D4A953]" />
                Activity Summary
              </h2>
            </div>
            <Card className="bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-sm">
              <CardContent className="p-5 space-y-5">
                {activityItems.map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={cn("h-8 w-8 rounded-full flex items-center justify-center", item.accent)}>
                        <item.icon size={14} />
                      </div>
                      <span className="text-xs font-semibold text-[#7A8580] font-poppins">{item.label}</span>
                    </div>
                    <Badge variant="outline" className="text-[10px] font-bold px-2 py-0.5 border-[#E2DDD4] text-[#1A2820] bg-[#FAFAF7] font-poppins uppercase tracking-wider">
                      {item.count}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}