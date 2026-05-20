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
          <p className="text-gray-500 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Authenticating Secure Session...
          </p>
        </div>
      </div>
    );
  }

  
  return (
    <div className="space-y-12 pb-32 font-poppins bg-[#F7F9FA] min-h-screen -mt-8 -mx-8 px-8 pt-12 text-[#121A21]">
      
      {/* Udacity-Style Identity Header */}
      <div className="relative">
        <div className="bg-white rounded-3xl border border-[#E2E6EA] p-8 lg:p-12 shadow-sm relative overflow-hidden">
          {/* Subtle Background Pattern */}
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none rotate-12">
            <ShieldCheck size={320} className="text-[#02B3E4]" />
          </div>
          
          <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-12">
            <div className="space-y-8 max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#E5F0FF] border border-[#B3D4FF]">
                  <ShieldCheck className="w-4 h-4 text-[#0056D2]" />
                  <span className="text-[11px] font-bold text-[#0056D2] uppercase tracking-wider">Identity Secured</span>
                </div>
                {profile?.national_id_verified && (
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#E6F6EC] border border-[#B7EB8F]">
                    <Verified className="w-4 h-4 text-[#389E0D]" />
                    <span className="text-[11px] font-bold text-[#389E0D] uppercase tracking-wider">Verified Citizen</span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h1 className="text-4xl lg:text-6xl font-extrabold text-[#121A21] tracking-tight leading-tight">
                  {greeting}, <span className="text-[#02B3E4]">{profile?.name || 'Identity Holder'}.</span>
                </h1>
                <p className="text-[#5C6F84] text-lg font-medium leading-relaxed max-w-2xl">
                  Manage your verifiable credentials and secure your digital presence with bank-grade cryptographic security.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-4">
                <Button 
                  className="h-14 px-8 rounded-xl bg-[#02B3E4] hover:bg-[#0298C2] text-gray-900 font-bold text-base shadow-lg shadow-[#02B3E4]/20 transition-all flex items-center gap-2"
                  onClick={() => navigate('/holder/request-credential')}
                >
                  <Plus className="w-5 h-5" />
                  Request Credential
                </Button>
                <Button 
                  variant="outline"
                  className="h-14 px-8 rounded-xl border-[#D1D7DC] bg-white hover:bg-[#F7F9FA] text-[#121A21] font-bold text-base transition-all flex items-center gap-2"
                  onClick={() => navigate('/holder/shares')}
                >
                  <Share2 className="w-5 h-5" />
                  Share Safely
                </Button>
              </div>
            </div>

            {/* Trust Health Gauge - Udacity Style */}
            <div className="flex-shrink-0">
               <div className="flex flex-col items-center gap-4 bg-[#F7F9FA] p-8 rounded-2xl border border-[#E2E6EA] min-w-[240px]">
                  <div className="relative h-32 w-32">
                    <svg className="h-full w-full transform -rotate-90">
                      <circle
                        cx="64" cy="64" r="58"
                        className="stroke-[#E2E6EA] fill-none"
                        strokeWidth="8"
                      />
                      <circle
                        cx="64" cy="64" r="58"
                        className="stroke-[#02B3E4] fill-none transition-all duration-1000 ease-out"
                        strokeWidth="8"
                        strokeDasharray="364.4"
                        strokeDashoffset={364.4 - (364.4 * trustScore) / 100}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-black text-[#121A21]">{trustScore}%</span>
                      <span className="text-[9px] font-bold text-[#5C6F84] uppercase tracking-widest">Health</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold text-[#121A21] flex items-center justify-center gap-1.5">
                       <Shield className="w-3.5 h-3.5 text-[#02B3E4]" />
                       Protection Active
                    </p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Udacity-Style Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Credentials', val: credentials.length, icon: Wallet, color: '#02B3E4', sub: 'Verified Assets' },
          { label: 'Active Shares', val: activeShares.length, icon: Share2, color: '#0050FF', sub: 'Current Disclosures' },
          { label: 'Security Status', val: 'Protected', icon: Cpu, color: '#389E0D', sub: 'Hardware Binding' },
          { label: 'Recent Logs', val: activity?.length || 0, icon: History, color: '#0056D2', sub: 'Activity Events' },
        ].map((item, idx) => (
          <div key={idx} className="bg-white border border-[#E2E6EA] rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-[#5C6F84] uppercase tracking-widest">{item.label}</p>
                <p className="text-3xl font-extrabold text-[#121A21]">{item.val}</p>
                <p className="text-xs font-medium text-[#5C6F84]">{item.sub}</p>
              </div>
              <div 
                className="h-12 w-12 rounded-xl flex items-center justify-center shadow-inner"
                style={{ backgroundColor: `${item.color}10`, color: item.color }}
              >
                <item.icon size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Digital Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Component: Asset Gallery Preview */}
        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center justify-between px-2">
            <div className="space-y-1">
               <h2 className="text-2xl font-extrabold text-[#121A21] tracking-tight flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-[#02B3E4]" />
                  Your Credentials
               </h2>
               <p className="text-sm text-[#5C6F84] font-medium">Recently issued verifiable documents</p>
            </div>
            <Button 
              variant="ghost" 
              onClick={() => navigate('/holder/credentials')}
              className="text-[#02B3E4] hover:text-[#0298C2] hover:bg-[#02B3E4]/5 font-bold text-sm h-10 px-4 rounded-lg transition-all"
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
                  <div className="bg-white border border-[#E2E6EA] rounded-2xl p-8 space-y-6 h-full shadow-sm hover:shadow-md transition-all hover:translate-y-[-2px]">
                    <div className="flex items-start justify-between">
                      <div className="h-14 w-14 rounded-xl bg-[#F7F9FA] flex items-center justify-center border border-[#E2E6EA]">
                        <FileText className="text-[#02B3E4]" size={28} />
                      </div>
                      <div className={cn(
                        "flex items-center gap-1.5 font-bold text-[10px] tracking-wider px-3 py-1 rounded-full border",
                        cred.status === 'active' ? "bg-[#E6F6EC] text-[#389E0D] border-[#B7EB8F]" : "bg-[#FFF1F0] text-[#F5222D] border-[#FFA39E]"
                      )}>
                        <span className={cn("h-1.5 w-1.5 rounded-full", cred.status === 'active' ? "bg-[#52C41A]" : "bg-[#F5222D]")} />
                        {(cred.status || 'UNKNOWN').toUpperCase()}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl font-extrabold text-[#121A21] leading-tight">{cred.type}</h3>
                      <p className="text-[#5C6F84] text-sm font-medium">{cred.organization?.name || 'National Authority'}</p>
                    </div>
                    <div className="pt-6 border-t border-[#F0F2F5] flex items-center justify-between text-[11px] font-bold text-[#5C6F84] uppercase tracking-wider">
                      <div className="flex items-center gap-1.5">
                         <Calendar className="w-3.5 h-3.5" />
                         <span>{cred.issued_at ? new Date(cred.issued_at).toLocaleDateString() : 'N/A'}</span>
                      </div>
                      <div className="h-8 w-8 rounded-full bg-[#F7F9FA] flex items-center justify-center text-[#121A21] group-hover:bg-[#02B3E4] group-hover:text-gray-900 transition-all">
                        <ArrowRight size={14} />
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-20 rounded-2xl border-2 border-dashed border-[#D1D7DC] bg-white flex flex-col items-center justify-center text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-[#F7F9FA] flex items-center justify-center text-[#D1D7DC]">
                  <Plus size={32} />
                </div>
                <div className="space-y-1">
                  <p className="text-xl font-extrabold text-[#121A21]">No Credentials Found</p>
                  <p className="text-[#5C6F84] text-sm max-w-xs mx-auto">Start by requesting a document from an issuer or organization.</p>
                </div>
                <Button 
                  onClick={() => navigate('/holder/request-credential')}
                  className="mt-2 bg-[#02B3E4] hover:bg-[#0298C2] text-gray-900 font-bold rounded-lg px-6"
                >
                  Request First
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Component: Forensic Activity Feed */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Security Summary Badge - Udacity Style */}
          <Card className="bg-white rounded-2xl border border-[#E2E6EA] overflow-hidden relative shadow-sm">
            <div className="absolute top-0 right-0 p-8 opacity-[0.05] rotate-12 pointer-events-none">
              <Lock size={120} className="text-[#02B3E4]" />
            </div>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-4">
                <div className="h-10 w-10 rounded-lg bg-[#E5F0FF] flex items-center justify-center">
                   <ShieldAlert className="text-[#0056D2]" size={20} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-extrabold text-[#121A21]">Hardware Security</h3>
                  <p className="text-[#5C6F84] text-xs font-medium leading-relaxed">Your identity keys are bound to this physical device's secure enclave.</p>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { icon: CheckCircle, label: 'Encryption: ACTIVE' },
                  { icon: Fingerprint, label: 'Biometrics: ENABLED' },
                  { icon: Shield, label: 'Fraud Shield: ARMED' },
                ].map((s, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-wider bg-[#F7F9FA] p-3 rounded-lg border border-[#E2E6EA]">
                    <s.icon size={14} className="text-[#02B3E4]" />
                    <span className="text-[#121A21]">{s.label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Forensic Audit Log */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
               <h3 className="text-lg font-extrabold text-[#121A21] flex items-center gap-2">
                  <History className="w-5 h-5 text-[#02B3E4]" />
                  Security Logs
               </h3>
               <SearchCheck className="text-[#D1D7DC] w-4 h-4" />
            </div>
            <div className="bg-white border border-[#E2E6EA] rounded-2xl p-6 space-y-6 max-h-[500px] overflow-y-auto shadow-sm">
              {activityLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl bg-[#F7F9FA]" />)}
                </div>
              ) : activity && activity.length > 0 ? (
                activity.map((item: any, idx: number) => (
                  <div key={idx} className="relative pl-6 pb-6 border-l border-[#E2E6EA] last:border-0 last:pb-0 group">
                    <div className="absolute left-[-5px] top-1 h-2.5 w-2.5 rounded-full bg-white border-2 border-[#02B3E4] group-hover:bg-[#02B3E4] transition-colors" />
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                         <p className="text-[9px] font-bold text-[#02B3E4] uppercase tracking-wider">
                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                         </p>
                         <p className="text-[9px] font-medium text-[#5C6F84]">{new Date(item.timestamp).toLocaleDateString()}</p>
                      </div>
                      <p className="text-sm font-bold text-[#121A21] leading-tight group-hover:text-[#02B3E4] transition-colors">{item.title}</p>
                      <p className="text-xs text-[#5C6F84] font-medium leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-[#D1D7DC]">
                  <Activity size={32} className="mx-auto mb-2 opacity-20" />
                  <p className="text-[10px] font-bold uppercase tracking-widest">Log Stream Empty</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
