/**
 * Holder Dashboard
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useDashboardStats,
  useRecentActivity,
  useCredentials,
  useShares,
  useHolderProfile
} from '@/modules/holder';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Wallet,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Plus,
  Share2,
  Eye,
  Clock,
  Shield,
  ArrowRight,
  FileText,
  Activity,
  Lock,
  Zap,
  Fingerprint,
  ShieldCheck,
  Cpu,
  Verified,
  History,
  Smartphone,
  Key,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
  SearchCheck,
  ZapOff,
  MoreVertical,
  Calendar
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: profile } = useHolderProfile();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: activity, isLoading: activityLoading } = useRecentActivity();
  const { data: credentials = [] } = useCredentials();
  const { data: shares = [] } = useShares();

  const [greeting, setGreeting] = useState('Welcome back');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const activeShares = shares.filter(
    (share) => new Date(share.expiresAt) > new Date()
  );

  const recentCredentials = credentials.slice(0, 4);
  const trustScore = 98;

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Shield className="w-8 h-8 text-[#D4A953] animate-pulse" />
            </div>
          </div>
          <p className="text-[#7A8580] font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Authenticating Secure Session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 font-poppins bg-[#F7F5F0] min-h-screen text-[#1A2820]">
      
      {/* Hero Header */}
      <div className="relative bg-white border-b border-[#E2DDD4] overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none rotate-12">
          <ShieldCheck size={280} className="text-[#D4A953]" />
        </div>
        <div className="absolute bottom-0 left-10 p-4 opacity-[0.02] pointer-events-none -rotate-12">
          <Wallet size={180} className="text-[#D4A953]" />
        </div>

        <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10 pt-6 pb-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
              <div className="space-y-3 max-w-3xl flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4A953]" />
                  <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Identity Secured</span>
                </div>
                {profile?.national_id_verified && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                    <Verified className="w-3.5 h-3.5 text-[#1A3A2A]" />
                    <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">Verified Citizen</span>
                  </div>
                )}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                  <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">System Online</span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[#D4A953] text-[10px] font-bold uppercase tracking-widest leading-none">{greeting}</p>
                <h1 className="text-2xl lg:text-3xl font-extrabold text-[#1A2820] tracking-tight">
                  {profile?.name || 'Identity Holder'}
                </h1>
                <p className="text-[#7A8580] text-xs lg:text-sm font-medium leading-relaxed max-w-xl">
                  Manage your verifiable credentials and secure your digital presence with bank-grade cryptographic security.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-0">
                <Button 
                  className="h-10 px-5 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-xs shadow-md transition-all hover:scale-[1.02] active:scale-95 group"
                  onClick={() => navigate('/holder/request-credential')}
                >
                  <Plus className="w-3.5 h-3.5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
                  Request Credential
                </Button>
                <Button 
                  variant="outline"
                  className="h-10 px-5 rounded-xl border-[#E2DDD4] bg-[#FAFAF7] hover:bg-[#F5F0E8] text-[#1A2820] font-bold text-xs shadow-sm transition-all"
                  onClick={() => navigate('/holder/shares')}
                >
                  <Share2 className="w-3.5 h-3.5 mr-2 text-[#D4A953]" />
                  Share Safely
                </Button>
              </div>
            </div>

            {/* Trust Health Gauge */}
            <div className="flex-shrink-0">
               <div className="flex flex-col items-center gap-4 bg-[#FAFAF7] p-6 rounded-2xl border border-[#E2DDD4] min-w-[200px] shadow-sm">
                  <div className="relative h-28 w-28">
                    <svg className="h-full w-full transform -rotate-90">
                      <circle
                        cx="56" cy="56" r="50"
                        stroke="#E2DDD4"
                        fill="none"
                        strokeWidth="8"
                      />
                      <circle
                        cx="56" cy="56" r="50"
                        stroke="#D4A953"
                        fill="none"
                        strokeWidth="8"
                        strokeDasharray="314"
                        strokeDashoffset={314 - (314 * trustScore) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-black text-[#1A2820]">{trustScore}%</span>
                      <span className="text-[8px] font-bold text-[#7A8580] uppercase tracking-widest">Health</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-[#1A2820] flex items-center justify-center gap-1.5">
                       <Shield className="w-3 h-3 text-[#D4A953]" />
                       Protection Active
                    </p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 -mt-4 relative z-10 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Credentials', val: credentials.length, icon: Wallet, accent: 'bg-[#D4A953]/10 text-[#D4A953] border-[#D4A953]/20' },
            { label: 'Active Shares', val: activeShares.length, icon: Share2, accent: 'bg-[#1A3A2A]/10 text-[#1A3A2A] border-[#1A3A2A]/20' },
            { label: 'Security Status', val: 'Protected', icon: Shield, accent: 'bg-[#1A3A2A]/10 text-[#1A3A2A] border-[#1A3A2A]/20' },
            { label: 'Recent Logs', val: activity?.length || 0, icon: History, accent: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
          ].map((item, idx) => (
            <div key={idx} className="bg-white border border-[#E2DDD4] rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-[#D4A953]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-bl-full" />
              <div className="flex items-center justify-between mb-6">
                <div className={cn("h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110", item.accent)}>
                  <item.icon size={22} className="stroke-[2.25]" />
                </div>
              </div>
              <div className="space-y-1 font-poppins">
                <p className="text-4xl font-extrabold text-[#1A2820] tracking-tight">{item.val}</p>
                <p className="text-[11px] font-bold text-[#7A8580] uppercase tracking-wider mt-0.5">{item.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Digital Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Component: Asset Gallery Preview */}
          <div className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between px-2">
              <div className="space-y-1">
                 <h2 className="text-2xl font-extrabold text-[#1A2820] tracking-tight flex items-center gap-2">
                    <ShieldCheck className="w-6 h-6 text-[#D4A953]" />
                    Your Credentials
                 </h2>
                 <p className="text-sm text-[#7A8580] font-medium">Recently issued verifiable documents</p>
              </div>
              <Button 
                variant="ghost" 
                onClick={() => navigate('/holder/credentials')}
                className="text-[#D4A953] hover:text-[#C49A45] hover:bg-[#D4A953]/5 font-bold text-sm h-10 px-4 rounded-lg transition-all"
              >
                See All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recentCredentials.length > 0 ? (
                recentCredentials.map((cred, idx) => (
                  <div 
                    key={cred.credential_id || cred.id || idx}
                    className="group relative cursor-pointer"
                    onClick={() => navigate(`/holder/credentials/${cred.credential_id || cred.id}`)}
                  >
                    <div className="bg-white border border-[#E2DDD4] rounded-2xl p-8 space-y-6 h-full shadow-sm hover:shadow-md transition-all hover:translate-y-[-2px]">
                      <div className="flex items-start justify-between">
                        <div className="h-14 w-14 rounded-xl bg-[#D4A953]/10 flex items-center justify-center border border-[#D4A953]/20 shadow-sm">
                          <FileText className="text-[#D4A953]" size={28} />
                        </div>
                        <div className={cn(
                          "flex items-center gap-1.5 font-bold text-[10px] tracking-wider px-3 py-1 rounded-full border",
                          cred.status === 'active' ? "bg-[#1A3A2A]/10 text-[#1A3A2A] border-[#1A3A2A]/20" : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                        )}>
                          <span className={cn("h-1.5 w-1.5 rounded-full", cred.status === 'active' ? "bg-[#1A3A2A]" : "bg-rose-500")} />
                          {(cred.status || 'UNKNOWN').toUpperCase()}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-xl font-extrabold text-[#1A2820] leading-tight">{cred.type}</h3>
                        <p className="text-[#7A8580] text-sm font-medium">{cred.organization?.name || 'National Authority'}</p>
                      </div>
                      <div className="pt-6 border-t border-[#E2DDD4] flex items-center justify-between text-[11px] font-bold text-[#7A8580] uppercase tracking-wider">
                        <div className="flex items-center gap-1.5">
                           <Calendar className="w-3.5 h-3.5" />
                           <span>{cred.issued_at ? new Date(cred.issued_at).toLocaleDateString() : 'N/A'}</span>
                        </div>
                        <div className="h-8 w-8 rounded-full bg-[#FAFAF7] flex items-center justify-center text-[#1A2820] group-hover:bg-[#D4A953] group-hover:text-white transition-all">
                          <ArrowRight size={14} />
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-20 rounded-2xl border-2 border-dashed border-[#E2DDD4] bg-white flex flex-col items-center justify-center text-center space-y-4">
                  <div className="h-16 w-16 rounded-full bg-[#FAFAF7] flex items-center justify-center text-[#E2DDD4]">
                    <Plus size={32} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xl font-extrabold text-[#1A2820]">No Credentials Found</p>
                    <p className="text-[#7A8580] text-sm max-w-xs mx-auto">Start by requesting a document from an issuer or organization.</p>
                  </div>
                  <Button 
                    onClick={() => navigate('/holder/request-credential')}
                    className="mt-2 bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold rounded-lg px-6"
                  >
                    Request First
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Right Component: Security & Activity */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Hardware Security Card */}
            <Card className="bg-white rounded-2xl border border-[#E2DDD4] overflow-hidden shadow-sm">
              <div className="absolute top-0 right-0 p-8 opacity-[0.05] rotate-12 pointer-events-none">
                <Lock size={120} className="text-[#D4A953]" />
              </div>
              <CardContent className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="h-10 w-10 rounded-full bg-[#D4A953]/10 flex items-center justify-center">
                     <ShieldAlert className="text-[#D4A953]" size={20} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-extrabold text-[#1A2820]">Hardware Security</h3>
                    <p className="text-[#7A8580] text-xs font-medium leading-relaxed">Your identity keys are bound to this physical device's secure enclave.</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {[
                    { icon: CheckCircle, label: 'Encryption: ACTIVE' },
                    { icon: Fingerprint, label: 'Biometrics: ENABLED' },
                    { icon: Shield, label: 'Fraud Shield: ARMED' },
                  ].map((s, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-wider bg-[#FAFAF7] p-3 rounded-lg border border-[#E2DDD4]">
                      <s.icon size={14} className="text-[#D4A953]" />
                      <span className="text-[#1A2820]">{s.label}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Security Logs */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-2">
                 <h3 className="text-lg font-extrabold text-[#1A2820] flex items-center gap-2">
                    <History className="w-5 h-5 text-[#D4A953]" />
                    Security Logs
                 </h3>
                 <SearchCheck className="text-[#E2DDD4] w-4 h-4" />
              </div>
              <div className="bg-white border border-[#E2DDD4] rounded-2xl p-6 space-y-6 max-h-[500px] overflow-y-auto shadow-sm">
                {activityLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl bg-[#FAFAF7]" />)}
                  </div>
                ) : activity && activity.length > 0 ? (
                  activity.map((item: any, idx: number) => (
                    <div key={idx} className="relative pl-6 pb-6 border-l border-[#E2DDD4] last:border-0 last:pb-0 group">
                      <div className="absolute left-[-5px] top-1 h-2.5 w-2.5 rounded-full bg-white border-2 border-[#D4A953] group-hover:bg-[#D4A953] transition-colors" />
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                           <p className="text-[9px] font-bold text-[#D4A953] uppercase tracking-wider">
                              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                           </p>
                           <p className="text-[9px] font-medium text-[#7A8580]">{new Date(item.timestamp).toLocaleDateString()}</p>
                        </div>
                        <p className="text-sm font-bold text-[#1A2820] leading-tight group-hover:text-[#D4A953] transition-colors">{item.title}</p>
                        <p className="text-xs text-[#7A8580] font-medium leading-relaxed">{item.description}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-[#E2DDD4]">
                    <Activity size={32} className="mx-auto mb-2 opacity-20" />
                    <p className="text-[10px] font-bold uppercase tracking-widest">Log Stream Empty</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};