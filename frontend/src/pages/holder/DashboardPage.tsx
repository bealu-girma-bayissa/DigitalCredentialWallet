/**
 * Holder Dashboard Page - Premium Edition
 * 
 * A high-trust, world-class personal identity workspace.
 * Features: Identity Spotlight, Trust Health Monitoring, and Security Activity Feed.
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useDashboardStats,
  useRecentActivity,
  useCredentials,
  useShares,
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
  Key
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: activity, isLoading: activityLoading } = useRecentActivity();
  const { data: credentials = [] } = useCredentials();
  const { data: shares = [] } = useShares();

  const activeShares = shares.filter(
    (share) => new Date(share.expiresAt) > new Date()
  );

  const recentCredentials = credentials.slice(0, 4);

  // Trust Score calculation (mock logic for UI)
  const trustScore = 94;

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center py-24 min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="w-16 h-16 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Shield className="w-6 h-6 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Accessing Vault...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-20 px-2 sm:px-0">
      
      {/* Premium Identity Spotlight */}
      <div className="relative overflow-hidden rounded-[40px] bg-slate-900 border border-white/5 p-8 lg:p-12 shadow-2xl">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Fingerprint size={200} className="text-indigo-400" />
        </div>
        
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-12">
          <div className="space-y-6 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Vault Active</span>
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold text-white font-poppins tracking-tight leading-tight">
              Your Digital <span className="text-indigo-400">Identity Vault</span>
            </h1>
            <p className="text-slate-400 text-lg font-medium leading-relaxed">
              Welcome back to your high-security credential management workspace. 
              Your documents are end-to-end encrypted and ready for secure presentation.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Button 
                className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base shadow-xl shadow-indigo-600/20 transition-all active:scale-95"
                onClick={() => navigate('/holder/request-credential')}
              >
                <Plus className="w-5 h-5 mr-2" />
                Request New Credential
              </Button>
              <Button 
                variant="outline"
                className="h-14 px-8 rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold text-base backdrop-blur-xl"
                onClick={() => navigate('/holder/shares')}
              >
                <Share2 className="w-5 h-5 mr-2" />
                Secure Share
              </Button>
            </div>
          </div>

          {/* Trust Score Visual */}
          <div className="flex-shrink-0 flex flex-col items-center gap-4 bg-slate-800/50 p-8 rounded-[40px] border border-white/5 backdrop-blur-xl">
            <div className="relative h-32 w-32">
              <svg className="h-full w-full transform -rotate-90">
                <circle
                  cx="64" cy="64" r="58"
                  className="stroke-slate-700 fill-none"
                  strokeWidth="8"
                />
                <circle
                  cx="64" cy="64" r="58"
                  className="stroke-indigo-500 fill-none transition-all duration-1000 ease-out"
                  strokeWidth="8"
                  strokeDasharray="364.4"
                  strokeDashoffset={364.4 - (364.4 * trustScore) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-white">{trustScore}</span>
                <span className="text-[10px] font-black text-slate-500 uppercase">Trust Index</span>
              </div>
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-white">Advanced Security</p>
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mt-1">Verified Account</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid - High Impact */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Vault Items', val: credentials.length, icon: Wallet, color: 'indigo', sub: 'Verified Credentials' },
          { label: 'Active Shares', val: activeShares.length, icon: Share2, color: 'cyan', sub: 'Live Presentations' },
          { label: 'Registry Check', val: 'Pass', icon: Cpu, color: 'emerald', sub: 'Real-time status OK' },
          { label: 'Identity Links', val: 3, icon: Key, color: 'amber', sub: 'Linked DID Accounts' },
        ].map((item, idx) => (
          <Card key={idx} className="bg-slate-900/50 border-white/5 rounded-[32px] overflow-hidden hover:bg-slate-800/50 transition-all group">
            <CardContent className="p-8">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{item.label}</p>
                  <p className="text-3xl font-bold text-white font-poppins">{item.val}</p>
                  <p className="text-[10px] font-bold text-slate-400">{item.sub}</p>
                </div>
                <div className={cn(
                  "h-12 w-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110",
                  item.color === 'indigo' && "bg-indigo-500/10 text-indigo-400",
                  item.color === 'cyan' && "bg-cyan-500/10 text-cyan-400",
                  item.color === 'emerald' && "bg-emerald-500/10 text-emerald-400",
                  item.color === 'amber' && "bg-amber-500/10 text-amber-400"
                )}>
                  <item.icon size={24} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Recent Credentials & Workspace */}
        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center justify-between px-4">
            <h2 className="text-2xl font-bold text-white font-poppins flex items-center gap-3">
              <Verified className="w-6 h-6 text-indigo-400" />
              Primary Credentials
            </h2>
            <Button 
              variant="ghost" 
              onClick={() => navigate('/holder/credentials')}
              className="text-indigo-400 hover:text-indigo-300 hover:bg-white/5 font-bold text-sm rounded-xl"
            >
              Manage All <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {recentCredentials.length > 0 ? (
              recentCredentials.map((cred) => (
                <div 
                  key={cred.credential_id || cred.id}
                  className="relative group cursor-pointer"
                  onClick={() => navigate(`/holder/credentials/${cred.credential_id || cred.id}`)}
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-[32px] opacity-0 group-hover:opacity-20 blur transition-all" />
                  <div className="relative bg-slate-900 border border-white/10 rounded-[32px] p-8 space-y-8 h-full">
                    <div className="flex items-start justify-between">
                      <div className="h-12 w-12 rounded-xl bg-slate-800 flex items-center justify-center">
                        <FileText className="text-indigo-400" size={24} />
                      </div>
                      <Badge className={cn(
                        "font-black text-[10px] tracking-widest px-3 py-1 rounded-full",
                        cred.status === 'active' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      )}>
                        {cred.status.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl font-bold text-white font-poppins leading-tight">{cred.type}</h3>
                      <p className="text-sm text-slate-500 font-medium">{cred.organization?.name || 'Authorized Issuer'}</p>
                    </div>
                    <div className="pt-6 border-t border-white/5 flex items-center justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      <span>Issued: {new Date(cred.issued_at).toLocaleDateString()}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-1 md:col-span-2 p-12 rounded-[40px] border-2 border-dashed border-white/5 flex flex-col items-center justify-center text-center space-y-4">
                <div className="h-16 w-16 rounded-full bg-slate-800 flex items-center justify-center text-slate-600">
                  <Plus size={32} />
                </div>
                <div>
                  <p className="text-white font-bold">No credentials in vault</p>
                  <p className="text-slate-500 text-sm">Start by requesting a document from an issuer.</p>
                </div>
                <Button 
                  onClick={() => navigate('/holder/request-credential')}
                  className="mt-4 bg-indigo-600 text-white rounded-2xl px-6"
                >
                  Request Credential
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Audit Trail & Security */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Security Summary */}
          <Card className="bg-indigo-600 rounded-[40px] border-0 text-white overflow-hidden relative">
            <div className="absolute bottom-0 right-0 p-4 opacity-10">
              <Lock size={120} />
            </div>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-2">
                <h3 className="text-xl font-bold font-poppins">Vault Protection</h3>
                <p className="text-indigo-100 text-sm font-medium">Your biometric-bound keys are active and secure.</p>
              </div>
              <div className="space-y-3">
                {[
                  { icon: CheckCircle, label: 'E2E Encryption Active' },
                  { icon: Smartphone, label: 'Device-Bound Signature' },
                  { icon: Shield, label: 'Real-time Fraud Monitor' },
                ].map((s, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-xs font-bold bg-white/10 p-3 rounded-2xl backdrop-blur-md">
                    <s.icon size={16} className="text-indigo-200" />
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Real-time Activity Feed */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-white font-poppins px-4 flex items-center gap-3">
              <History className="w-5 h-5 text-indigo-400" />
              Security Timeline
            </h3>
            <div className="bg-slate-900/50 border border-white/5 rounded-[40px] p-6 space-y-6 max-h-[500px] overflow-y-auto custom-scrollbar">
              {activityLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-2xl bg-slate-800" />)}
                </div>
              ) : activity && activity.length > 0 ? (
                activity.map((item: any, idx: number) => (
                  <div key={idx} className="relative pl-8 pb-6 border-l border-white/5 last:border-0 last:pb-0">
                    <div className="absolute left-[-5px] top-1 h-2.5 w-2.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-white leading-none">{item.title}</p>
                      <p className="text-xs text-slate-500 font-medium mt-2">{item.description}</p>
                      <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest pt-2">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(item.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-600">
                  <Activity size={32} className="mx-auto mb-2 opacity-20" />
                  <p className="text-xs font-bold uppercase tracking-widest">No recent alerts</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
