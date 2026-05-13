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
import { IssueCredentialModal } from '@/modules/issuer/features/issue/components/IssueCredentialModal';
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
  Sparkles,
  Fingerprint,
  ShieldCheck,
  Search,
  Settings,
  MoreHorizontal,
  History,
  Cpu,
  Verified,
  Globe
} from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export function IssuerDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { stats, isLoading, error } = useDashboard(user?.organization_id ? String(user.organization_id) : undefined);
  const { data: profile } = useIssuerProfile();
  const { data: signatories } = useSignatories();
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isAddSignatoryOpen, setIsAddSignatoryOpen] = useState(false);
  const [greeting, setGreeting] = useState('Welcome back');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  if (isLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh]">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Cpu className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Initializing Authority Node...
        </p>
      </div>
    </div>
  );

  if (error) return (
    <div className="p-20 text-center space-y-6 max-w-lg mx-auto">
      <div className="h-20 w-20 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto">
        <AlertCircle className="w-10 h-10 text-rose-500" />
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-white font-poppins">Synchronization Error</h2>
        <p className="text-slate-400 text-sm">{error}</p>
      </div>
      <Button 
        onClick={() => window.location.reload()}
        className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-8"
      >
        Retry Handshake
      </Button>
    </div>
  );

  if (!stats) return null;

  return (
    <div className="min-h-screen font-poppins text-slate-200 pb-32 space-y-16">
      
      {/* Authority HUD Header */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 group-hover:opacity-70 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-[48px] bg-slate-900 border border-white/10 p-10 lg:p-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none rotate-12">
            <Globe size={300} className="text-indigo-400" />
          </div>
          
          <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-16">
            <div className="space-y-10 max-w-3xl">
              <div className="flex items-center gap-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Authority Node Active</span>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <Verified className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Registry Sync OK</span>
                </div>
              </div>

              <div className="space-y-4">
                <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
                  {greeting}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-300 to-purple-400">{user?.organization?.name || 'Issuer'}.</span>
                </h1>
                <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                  Your organization is authorized to issue and manage digital credentials. 
                  All issuance operations are secured with cryptographic signatures and logged in the forensic audit stream.
                </p>
              </div>

              <div className="flex flex-wrap gap-5">
                <Button 
                  onClick={() => setIsIssueModalOpen(true)}
                  className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg shadow-2xl shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
                >
                  <Plus className="w-6 h-6 mr-3 group-hover:rotate-90 transition-transform duration-300" />
                  Issue New Credential
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate('/issuer/requests')}
                  className="h-16 px-10 rounded-[24px] border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold text-lg backdrop-blur-xl transition-all"
                >
                  <Clock className="w-6 h-6 mr-3" />
                  Pending Queue ({stats.pendingRequests || 0})
                </Button>
              </div>
            </div>

            {/* Quick Metrics HUD */}
            <div className="flex-shrink-0 relative">
               <div className="absolute -inset-8 bg-indigo-500/5 rounded-full blur-2xl" />
               <div className="relative flex flex-col items-center gap-6 bg-slate-800/30 p-10 rounded-[48px] border border-white/5 backdrop-blur-2xl shadow-inner min-w-[280px]">
                  <div className="relative h-40 w-40">
                    <svg className="h-full w-full transform -rotate-90">
                      <circle cx="80" cy="80" r="74" className="stroke-slate-800/50 fill-none" strokeWidth="10" />
                      <circle
                        cx="80" cy="80" r="74"
                        className="stroke-indigo-500 fill-none transition-all duration-[2000ms] ease-in-out"
                        strokeWidth="10"
                        strokeDasharray="465"
                        strokeDashoffset={465 - (465 * 92) / 100}
                        strokeLinecap="round"
                        style={{ filter: 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.4))' }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-4xl font-black text-white">92%</span>
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Efficiency</span>
                    </div>
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-sm font-bold text-white flex items-center justify-center gap-2">
                       <TrendingUp className="w-4 h-4 text-emerald-400" />
                       High Capacity
                    </p>
                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest animate-pulse">Live Performance Data</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Holographic Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: 'Total Issued', val: stats.totalCredentials || 0, icon: FileText, color: 'indigo', sub: 'Historical Records' },
          { label: 'Active Now', val: stats.activeCredentials || 0, icon: CheckCircle, color: 'emerald', sub: 'Verified Assets' },
          { label: 'Revoked', val: stats.revokedCredentials || 0, icon: XCircle, color: 'rose', sub: 'Invalidated Items' },
          { label: 'Pending Approval', val: stats.pendingRequests || 0, icon: Clock, color: 'amber', sub: 'Awaiting Sign-off' },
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
                  item.color === 'emerald' && "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                  item.color === 'rose' && "bg-rose-500/10 text-rose-400 border border-rose-500/20",
                  item.color === 'amber' && "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                )}>
                  <item.icon size={28} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Authority Control Center Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Column: Management Hub */}
        <div className="lg:col-span-8 space-y-12">
          
          {/* Quick Shortcuts */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <Zap className="w-6 h-6 text-indigo-400" />
                  Management HUD
                </h2>
                <p className="text-sm text-slate-500 font-medium">Core authority operations shortcuts</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { label: 'Issue Credential', desc: 'Secure document generation', icon: Plus, path: 'issue', color: 'indigo' },
                { label: 'Request Queue', desc: `${stats.pendingRequests || 0} items pending`, icon: Clock, path: '/issuer/requests', color: 'amber' },
                { label: 'Asset Gallery', desc: 'View all issued records', icon: FileText, path: '/issuer/credentials', color: 'emerald' },
                { label: 'Reporting Engine', desc: 'Performance & audit data', icon: BarChart3, path: '/issuer/reports', color: 'purple' },
              ].map((action, i) => (
                <button
                  key={i}
                  onClick={action.path === 'issue' ? () => setIsIssueModalOpen(true) : () => navigate(action.path)}
                  className="group relative bg-slate-900/50 border border-white/5 rounded-[32px] p-8 text-left hover:bg-slate-800/50 transition-all hover:scale-[1.02] active:scale-95 shadow-xl backdrop-blur-md overflow-hidden"
                >
                  <div className={cn(
                    "absolute top-0 right-0 p-12 opacity-5 pointer-events-none translate-x-4 translate-y-[-4px]",
                    action.color === 'indigo' && "text-indigo-400",
                    action.color === 'amber' && "text-amber-400",
                    action.color === 'emerald' && "text-emerald-400",
                    action.color === 'purple' && "text-purple-400"
                  )}>
                    <action.icon size={120} />
                  </div>
                  <div className="relative z-10 flex items-center gap-6">
                    <div className={cn(
                      "h-16 w-16 rounded-[20px] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-6",
                      action.color === 'indigo' && "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
                      action.color === 'amber' && "bg-amber-500/10 text-amber-400 border border-amber-500/20",
                      action.color === 'emerald' && "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                      action.color === 'purple' && "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                    )}>
                      <action.icon size={32} />
                    </div>
                    <div>
                      <p className="font-bold text-white text-lg leading-none mb-2">{action.label}</p>
                      <p className="text-sm text-slate-500 font-medium">{action.desc}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Activity Feed / Audit Logs */}
          <div className="space-y-6">
             <div className="flex items-center justify-between px-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <Activity className="w-6 h-6 text-indigo-400" />
                  Forensic Activity
                </h2>
                <Button 
                  variant="ghost" 
                  className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-xl"
                >
                  View Full Stream <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
             </div>
             
             <div className="bg-slate-900/50 border border-white/5 rounded-[48px] p-8 space-y-8 backdrop-blur-md shadow-2xl">
                {stats.recentActivity && stats.recentActivity.length > 0 ? (
                  stats.recentActivity.slice(0, 5).map((activity: any, i: number) => (
                    <div key={i} className="flex items-start gap-6 p-6 rounded-[32px] hover:bg-white/5 transition-all group">
                      <div className={cn(
                        "h-14 w-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110",
                        activity.type === 'issued' ? 'bg-emerald-500/10 text-emerald-400' :
                        activity.type === 'revoked' ? 'bg-rose-500/10 text-rose-400' :
                        activity.type === 'request_approved' ? 'bg-indigo-500/10 text-indigo-400' :
                        'bg-amber-500/10 text-amber-400'
                      )}>
                        {activity.type === 'issued' && <CheckCircle size={28} />}
                        {activity.type === 'revoked' && <XCircle size={28} />}
                        {activity.type === 'request_approved' && <FileCheck size={28} />}
                        {activity.type === 'request_rejected' && <AlertCircle size={28} />}
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">{activity.description}</p>
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{activity.timestamp}</span>
                        </div>
                        {activity.user && (
                          <p className="text-xs text-slate-500 font-medium">Executed by: <span className="text-slate-300">{activity.user}</span></p>
                        )}
                        <div className="pt-2 flex items-center gap-2">
                           <div className="h-1 w-1 rounded-full bg-slate-700" />
                           <span className="text-[10px] font-black text-indigo-400/60 uppercase tracking-tighter">Cryptographically Signed</span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-20 text-center space-y-4">
                    <History size={48} className="mx-auto text-slate-700 opacity-20" />
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">No recent audit logs</p>
                  </div>
                )}
             </div>
          </div>
        </div>

        {/* Right Column: Profile & Context */}
        <div className="lg:col-span-4 space-y-10">
          
          {/* Notification Center Integration */}
          <div className="relative group">
             <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-[48px] blur opacity-0 group-hover:opacity-100 transition-opacity" />
             <div className="relative rounded-[48px] overflow-hidden border border-white/10 bg-slate-900/50 backdrop-blur-xl shadow-2xl">
                <NotificationCenter />
             </div>
          </div>

          {/* Authority Profile Card */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[48px] border border-white/5 overflow-hidden shadow-2xl">
            <CardHeader className="border-b border-white/5 bg-white/5 px-10 py-8">
              <CardTitle className="text-lg font-bold text-white flex items-center gap-3">
                <Users className="w-5 h-5 text-indigo-400" />
                Authority Identity
              </CardTitle>
            </CardHeader>
            <CardContent className="p-10 space-y-8">
              <div className="flex items-center gap-6">
                 <div className="h-20 w-20 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner">
                    <Globe size={40} />
                 </div>
                 <div className="space-y-1">
                    <p className="text-2xl font-bold text-white leading-tight">{user?.organization?.name || 'Issuer'}</p>
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-widest">{user?.role || 'Authority Operator'}</p>
                 </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/5">
                {[
                  { label: 'Registry Status', val: 'Verified & Registered', icon: ShieldCheck, color: 'emerald' },
                  { label: 'Blockchain ID', val: '0x...f492', icon: Fingerprint, color: 'indigo' },
                ].map((info, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-3">
                      <info.icon size={16} className={cn(
                        info.color === 'emerald' ? 'text-emerald-400' : 'text-indigo-400'
                      )} />
                      <span className="text-xs font-bold text-slate-400">{info.label}</span>
                    </div>
                    <span className="text-xs font-black text-white">{info.val}</span>
                  </div>
                ))}
              </div>

              <Button 
                onClick={() => navigate('/issuer/settings')}
                className="w-full h-14 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-bold transition-all border border-white/10"
              >
                Manage Profile
              </Button>
            </CardContent>
          </Card>

          {/* Trust Ecosystem Badge */}
          <div className="relative overflow-hidden rounded-[48px] bg-gradient-to-br from-indigo-600 to-indigo-800 p-10 text-white shadow-2xl">
            <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12 pointer-events-none">
              <ShieldCheck size={160} />
            </div>
            <div className="relative z-10 space-y-6">
              <div className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                 <Award className="text-white" size={28} />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold font-poppins">Institutional Trust</h3>
                <p className="text-indigo-100 text-sm font-medium leading-relaxed">
                  Your organization is currently operating within the National Digital Identity Framework. 
                  All issued credentials maintain a cryptographically verifiable chain of trust.
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4">
                 <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="h-8 w-8 rounded-full border-2 border-indigo-700 bg-indigo-500 flex items-center justify-center text-[10px] font-black">
                         {i}
                      </div>
                    ))}
                 </div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Active Ecosystem Participant</p>
              </div>
            </div>
          </div>

        </div>
      </div>

      <IssueCredentialModal open={isIssueModalOpen} onOpenChange={setIsIssueModalOpen} />
      <AddSignatoryDialog open={isAddSignatoryOpen} onOpenChange={setIsAddSignatoryOpen} />
    </div>
  );
}
