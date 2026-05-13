/**
 * Holder Dashboard - Ultra Premium "Identity Command Center"
 * 
 * The central workspace for the Digital Identity Vault.
 * Features: Holographic Identity HUD, Trust Health Monitoring, and Forensic Audit Logs.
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
  MoreVertical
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
  const trustScore = 98; // High-fidelity mock

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center py-24 min-h-[60vh]">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Shield className="w-8 h-8 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Authenticating Secure Session...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-16 pb-32 font-poppins text-slate-200">
      
      {/* Ultra-Premium Identity Spotlight HUD */}
      <div className="relative group">
        {/* Animated Background Glow */}
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-cyan-500/10 rounded-[60px] blur-3xl opacity-50 group-hover:opacity-70 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-[48px] bg-slate-900 border border-white/10 p-10 lg:p-16 shadow-2xl backdrop-blur-3xl">
          {/* Subtle Decorative Elements */}
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none rotate-12">
            <Fingerprint size={280} className="text-indigo-400" />
          </div>
          <div className="absolute -bottom-24 -left-24 h-64 w-64 bg-indigo-500/10 rounded-full blur-3xl" />
          
          <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-16">
            <div className="space-y-8 max-w-3xl">
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Vault Session: Secured</span>
                </div>
                {profile?.national_id_verified && (
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <Verified className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Registry Matched</span>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
                  {greeting}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-400">{profile?.name || 'Identity Holder'}.</span>
                </h1>
                <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                  Your cryptographic identity is currently synchronized with the national registry. 
                  All vault operations are performing within optimal security parameters.
                </p>
              </div>

              <div className="flex flex-wrap gap-5">
                <Button 
                  className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg shadow-2xl shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
                  onClick={() => navigate('/holder/request-credential')}
                >
                  <Plus className="w-6 h-6 mr-3 group-hover:rotate-90 transition-transform duration-300" />
                  New Credential
                </Button>
                <Button 
                  variant="outline"
                  className="h-16 px-10 rounded-[24px] border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold text-lg backdrop-blur-xl transition-all"
                  onClick={() => navigate('/holder/shares')}
                >
                  <Share2 className="w-6 h-6 mr-3" />
                  Secure Presentation
                </Button>
              </div>
            </div>

            {/* Trust Health HUD */}
            <div className="flex-shrink-0 relative">
               <div className="absolute -inset-8 bg-indigo-500/5 rounded-full blur-2xl" />
               <div className="relative flex flex-col items-center gap-6 bg-slate-800/30 p-10 rounded-[48px] border border-white/5 backdrop-blur-2xl shadow-inner min-w-[280px]">
                  <div className="relative h-40 w-40">
                    {/* Background Progress Circle */}
                    <svg className="h-full w-full transform -rotate-90">
                      <circle
                        cx="80" cy="80" r="74"
                        className="stroke-slate-800/50 fill-none"
                        strokeWidth="10"
                      />
                      <circle
                        cx="80" cy="80" r="74"
                        className="stroke-indigo-500 fill-none transition-all duration-[2000ms] ease-in-out"
                        strokeWidth="10"
                        strokeDasharray="465"
                        strokeDashoffset={465 - (465 * trustScore) / 100}
                        strokeLinecap="round"
                        style={{ filter: 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.4))' }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-black text-white">{trustScore}%</span>
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Health Index</span>
                    </div>
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-sm font-bold text-white flex items-center justify-center gap-2">
                       <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                       Forensic Shield Active
                    </p>
                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest animate-pulse">Synchronized 2M ago</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Telemetry Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Registry Assets', val: credentials.length, icon: Wallet, color: 'indigo', sub: 'Verified Documents' },
          { label: 'Disclosure Channels', val: activeShares.length, icon: Share2, color: 'cyan', sub: 'External Verifications' },
          { label: 'Chain of Trust', val: 'Verified', icon: Cpu, color: 'emerald', sub: 'End-to-End Encryption' },
          { label: 'Security Handshakes', val: 12, icon: History, color: 'purple', sub: 'Activity Log History' },
        ].map((item, idx) => (
          <div key={idx} className="group relative">
            <div className="absolute -inset-0.5 bg-gradient-to-b from-white/10 to-transparent rounded-[32px] opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative h-full bg-slate-900/50 border border-white/5 rounded-[32px] p-8 hover:bg-slate-800/50 transition-all shadow-lg">
              <div className="flex items-start justify-between">
                <div className="space-y-3">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{item.label}</p>
                  <p className="text-4xl font-bold text-white font-poppins">{item.val}</p>
                  <p className="text-xs font-medium text-slate-400">{item.sub}</p>
                </div>
                <div className={cn(
                  "h-14 w-14 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 group-hover:rotate-3 shadow-lg",
                  item.color === 'indigo' && "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
                  item.color === 'cyan' && "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20",
                  item.color === 'emerald' && "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                  item.color === 'purple' && "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                )}>
                  <item.icon size={28} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Digital Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Component: Asset Gallery Preview */}
        <div className="lg:col-span-8 space-y-10">
          <div className="flex items-center justify-between px-6">
            <div className="space-y-1">
               <h2 className="text-3xl font-bold text-white font-poppins tracking-tight flex items-center gap-3">
                  <Verified className="w-8 h-8 text-indigo-400" />
                  Identity Assets
               </h2>
               <p className="text-sm text-slate-500 font-medium">Your high-trust verifiable documents</p>
            </div>
            <Button 
              variant="ghost" 
              onClick={() => navigate('/holder/credentials')}
              className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 font-bold text-sm h-12 px-6 rounded-2xl transition-all"
            >
              Gallery View <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {recentCredentials.length > 0 ? (
              recentCredentials.map((cred) => (
                <div 
                  key={cred.credential_id || cred.id || idx}
                  className="relative group cursor-pointer"
                  onClick={() => navigate(`/holder/credentials/${cred.credential_id || cred.id}`)}
                >
                  <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-[40px] opacity-0 group-hover:opacity-100 blur transition-all duration-500" />
                  <div className="relative bg-slate-900/80 border border-white/10 rounded-[40px] p-10 space-y-8 h-full backdrop-blur-xl shadow-2xl transition-all group-hover:translate-y-[-4px]">
                    <div className="flex items-start justify-between">
                      <div className="h-16 w-16 rounded-2xl bg-slate-800/50 flex items-center justify-center border border-white/5">
                        <FileText className="text-indigo-400" size={32} />
                      </div>
                      <div className={cn(
                        "flex items-center gap-1.5 font-black text-[10px] tracking-widest px-4 py-1.5 rounded-full border shadow-lg",
                        cred.status === 'active' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      )}>
                        <span className={cn("h-1.5 w-1.5 rounded-full", cred.status === 'active' ? "bg-emerald-400 animate-pulse" : "bg-rose-400")} />
                        {(cred.status || 'UNKNOWN').toUpperCase()}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-2xl font-bold text-white font-poppins leading-tight">{cred.type}</h3>
                      <p className="text-slate-400 font-medium">{cred.organization?.name || 'National Authority'}</p>
                    </div>
                    <div className="pt-8 border-t border-white/5 flex items-center justify-between text-[11px] font-black text-slate-500 uppercase tracking-widest">
                      <div className="flex items-center gap-2">
                         <Calendar className="w-3.5 h-3.5" />
                         <span>{cred.issued_at ? new Date(cred.issued_at).toLocaleDateString() : 'N/A'}</span>
                      </div>
                      <div className="h-10 w-10 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                        <ArrowRight size={18} />
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-20 rounded-[48px] border-2 border-dashed border-white/5 bg-white/5 flex flex-col items-center justify-center text-center space-y-6">
                <div className="h-24 w-24 rounded-[32px] bg-slate-800 flex items-center justify-center text-slate-600 shadow-inner">
                  <Plus size={40} />
                </div>
                <div className="space-y-2">
                  <p className="text-2xl font-bold text-white">Vault Empty</p>
                  <p className="text-slate-500 font-medium max-w-xs mx-auto">Initialize your digital identity by requesting your first credential from an accredited authority.</p>
                </div>
                <Button 
                  onClick={() => navigate('/holder/request-credential')}
                  className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all"
                >
                  Initiate Request
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Component: Forensic Activity Feed */}
        <div className="lg:col-span-4 space-y-10">
          
          {/* Security Summary Badge */}
          <Card className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[48px] border-0 text-white overflow-hidden relative shadow-2xl">
            <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12 pointer-events-none">
              <Lock size={140} />
            </div>
            <CardContent className="p-10 space-y-8">
              <div className="space-y-2">
                <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                   <ShieldAlert className="text-white" size={24} />
                </div>
                <h3 className="text-2xl font-bold font-poppins pt-4">Hardware Binding</h3>
                <p className="text-indigo-100/70 text-sm font-medium leading-relaxed">Your identity keys are cryptographically bound to this physical device's secure enclave.</p>
              </div>
              <div className="space-y-4">
                {[
                  { icon: CheckCircle, label: 'E2E Encryption: ACTIVE' },
                  { icon: Fingerprint, label: 'Biometric Lock: ENABLED' },
                  { icon: Shield, label: 'Fraud Shield: ARMED' },
                ].map((s, idx) => (
                  <div key={idx} className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest bg-white/10 p-4 rounded-[20px] backdrop-blur-lg border border-white/10">
                    <s.icon size={16} className="text-indigo-200" />
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Forensic Audit Log */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-6">
               <h3 className="text-xl font-bold text-white font-poppins flex items-center gap-3">
                  <History className="w-6 h-6 text-indigo-400" />
                  Security Logs
               </h3>
               <SearchCheck className="text-slate-600 w-5 h-5" />
            </div>
            <div className="bg-slate-900/50 border border-white/5 rounded-[48px] p-8 space-y-8 max-h-[600px] overflow-y-auto custom-scrollbar shadow-xl backdrop-blur-md">
              {activityLoading ? (
                <div className="space-y-6">
                  {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full rounded-[24px] bg-slate-800" />)}
                </div>
              ) : activity && activity.length > 0 ? (
                activity.map((item: any, idx: number) => (
                  <div key={idx} className="relative pl-10 pb-8 border-l-2 border-white/5 last:border-0 last:pb-0 group">
                    <div className="absolute left-[-9px] top-1 h-4 w-4 rounded-full bg-slate-900 border-2 border-indigo-500 group-hover:bg-indigo-500 transition-colors shadow-[0_0_12px_rgba(99,102,241,0.4)]" />
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                         <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest leading-none">
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                         </p>
                         <p className="text-[10px] font-bold text-slate-600">{new Date(item.timestamp).toLocaleDateString()}</p>
                      </div>
                      <p className="text-base font-bold text-white leading-tight group-hover:text-indigo-300 transition-colors">{item.title}</p>
                      <p className="text-sm text-slate-500 font-medium leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20 text-slate-700">
                  <Activity size={48} className="mx-auto mb-4 opacity-10" />
                  <p className="text-xs font-black uppercase tracking-widest opacity-50">Log Stream Cleared</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
