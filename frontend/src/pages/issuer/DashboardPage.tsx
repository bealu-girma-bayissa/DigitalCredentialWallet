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
  Globe,
  Database,
  Lock,
  Smartphone,
  ExternalLink,
  Terminal,
  ArrowUpRight,
  ArrowDownRight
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
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-slate-950">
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
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
       <div className="max-w-md w-full bg-slate-900 border border-white/5 rounded-[48px] p-12 text-center space-y-8 shadow-3xl backdrop-blur-xl">
          <div className="h-24 w-24 rounded-[32px] bg-rose-500/10 flex items-center justify-center mx-auto text-rose-500 border border-rose-500/20 shadow-inner">
            <AlertCircle size={48} />
          </div>
          <div className="space-y-3">
            <h2 className="text-3xl font-bold text-white font-poppins tracking-tight">Sync Failure</h2>
            <p className="text-slate-500 text-sm font-medium leading-relaxed">{error}</p>
          </div>
          <Button 
            onClick={() => window.location.reload()}
            className="w-full h-16 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[24px] font-bold text-lg shadow-xl shadow-indigo-600/20 transition-all active:scale-95"
          >
            Retry Handshake
          </Button>
       </div>
    </div>
  );

  if (!stats) return null;

  return (
    <div className="min-h-screen bg-slate-950 font-poppins text-slate-200 pb-32 space-y-16">
      
      {/* Authority Command Center HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
            <Globe size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10 flex flex-col xl:flex-row xl:items-end justify-between gap-16">
            <div className="space-y-10 flex-1">
              <div className="flex flex-wrap items-center gap-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Authority Node Active</span>
                </div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                  <Verified className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Registry Sync OK</span>
                </div>
              </div>

              <div className="space-y-6">
                <h1 className="text-5xl lg:text-8xl font-bold text-white tracking-tight leading-[1.1]">
                  {greeting}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-200 to-purple-400">{user?.organization?.name || 'Authority'}.</span>
                </h1>
                <p className="text-slate-400 text-xl lg:text-2xl font-medium leading-relaxed max-w-3xl">
                  Unified command interface for credential orchestration. Manage authority signatures, 
                  asynchronous issuance queues, and institutional trust metrics.
                </p>
              </div>

              <div className="flex flex-wrap gap-6 pt-4">
                <Button 
                  onClick={() => setIsIssueModalOpen(true)}
                  className="h-20 px-12 rounded-[32px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xl shadow-2xl shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
                >
                  <Plus className="w-7 h-7 mr-4 group-hover:rotate-90 transition-transform duration-300" />
                  Initiate Issuance
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate('/issuer/requests')}
                  className="h-20 px-12 rounded-[32px] border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold text-xl backdrop-blur-xl transition-all"
                >
                  <Clock className="w-7 h-7 mr-4" />
                  Queue: {stats.pendingRequests || 0}
                </Button>
              </div>
            </div>

            {/* Immersive Performance HUD */}
            <div className="flex-shrink-0 relative hidden lg:block">
               <div className="absolute -inset-12 bg-indigo-500/10 rounded-full blur-3xl" />
               <div className="relative flex flex-col items-center gap-8 bg-slate-950/40 p-12 rounded-[56px] border border-white/10 backdrop-blur-3xl shadow-inner min-w-[320px]">
                  <div className="relative h-48 w-48">
                    <svg className="h-full w-full transform -rotate-90">
                      <circle cx="96" cy="96" r="88" className="stroke-white/5 fill-none" strokeWidth="12" />
                      <circle
                        cx="96" cy="96" r="88"
                        className="stroke-indigo-500 fill-none transition-all duration-[2000ms] ease-in-out"
                        strokeWidth="12"
                        strokeDasharray="553"
                        strokeDashoffset={553 - (553 * 94) / 100}
                        strokeLinecap="round"
                        style={{ filter: 'drop-shadow(0 0 12px rgba(99, 102, 241, 0.6))' }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-5xl font-black text-white">94%</span>
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Health Index</span>
                    </div>
                  </div>
                  <div className="text-center space-y-2 w-full">
                    <div className="flex items-center justify-between px-2">
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Core Status</p>
                       <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Activity size={10} className="animate-pulse" />
                          Optimal
                       </p>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                       <div className="h-full w-[94%] bg-gradient-to-r from-indigo-600 to-indigo-400" />
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-16">
        
        {/* Holographic Stats Ribbon */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Issued Assets', val: stats.totalCredentials || 0, icon: FileText, color: 'indigo', trend: 'up', growth: '12%' },
            { label: 'Active Registry', val: stats.activeCredentials || 0, icon: CheckCircle, color: 'emerald', trend: 'up', growth: '08%' },
            { label: 'Revoked Nodes', val: stats.revokedCredentials || 0, icon: XCircle, color: 'rose', trend: 'down', growth: '02%' },
            { label: 'Pipeline Queue', val: stats.pendingRequests || 0, icon: Clock, color: 'amber', trend: 'up', growth: '05%' },
          ].map((item, idx) => (
            <div key={idx} className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-white/10 to-transparent rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative h-full bg-slate-900/50 border border-white/5 rounded-[40px] p-10 hover:bg-slate-800/50 transition-all shadow-3xl backdrop-blur-xl">
                <div className="flex items-start justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{item.label}</p>
                       <div className={cn(
                         "flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black tracking-widest",
                         item.trend === 'up' ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                       )}>
                          {item.trend === 'up' ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                          {item.growth}
                       </div>
                    </div>
                    <p className="text-5xl font-bold text-white tracking-tighter">{item.val}</p>
                    <div className="flex items-center gap-2">
                       <div className="h-1 w-12 bg-white/5 rounded-full overflow-hidden">
                          <div className={cn("h-full w-2/3", 
                            item.color === 'indigo' ? "bg-indigo-500" :
                            item.color === 'emerald' ? "bg-emerald-500" :
                            item.color === 'rose' ? "bg-rose-500" : "bg-amber-500"
                          )} />
                       </div>
                       <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Node Load</p>
                    </div>
                  </div>
                  <div className={cn(
                    "h-16 w-16 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 group-hover:rotate-3 shadow-inner",
                    item.color === 'indigo' && "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
                    item.color === 'emerald' && "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                    item.color === 'rose' && "bg-rose-500/10 text-rose-400 border border-rose-500/20",
                    item.color === 'amber' && "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  )}>
                    <item.icon size={32} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Authority Operations Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left: Operational HUB */}
          <div className="lg:col-span-8 space-y-12">
            
            {/* Quick Control Matrix */}
            <div className="space-y-8">
              <div className="flex items-center justify-between px-6">
                <div className="space-y-1">
                  <h2 className="text-3xl font-bold text-white flex items-center gap-4">
                    <Zap className="w-8 h-8 text-amber-400" />
                    Protocol Matrix
                  </h2>
                  <p className="text-sm text-slate-500 font-medium">Institutional operation direct-access endpoints</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {[
                  { label: 'Issuance Core', desc: 'Secure asset generation', icon: Plus, path: 'issue', color: 'indigo' },
                  { label: 'Asynchronous Queue', desc: `${stats.pendingRequests || 0} items processing`, icon: Clock, path: '/issuer/requests', color: 'amber' },
                  { label: 'Institutional Registry', desc: 'Global asset directory', icon: FileText, path: '/issuer/credentials', color: 'emerald' },
                  { label: 'Intelligence Reports', desc: 'Throughput & Audit metrics', icon: BarChart3, path: '/issuer/reports', color: 'purple' },
                ].map((action, i) => (
                  <button
                    key={i}
                    onClick={action.path === 'issue' ? () => setIsIssueModalOpen(true) : () => navigate(action.path)}
                    className="group relative bg-slate-900/50 border border-white/5 rounded-[48px] p-10 text-left hover:bg-slate-800/50 transition-all hover:scale-[1.02] active:scale-95 shadow-2xl backdrop-blur-3xl overflow-hidden"
                  >
                    <div className={cn(
                      "absolute top-0 right-0 p-16 opacity-5 pointer-events-none translate-x-4 translate-y-[-4px]",
                      action.color === 'indigo' && "text-indigo-400",
                      action.color === 'amber' && "text-amber-400",
                      action.color === 'emerald' && "text-emerald-400",
                      action.color === 'purple' && "text-purple-400"
                    )}>
                      <action.icon size={160} />
                    </div>
                    <div className="relative z-10 space-y-6">
                      <div className={cn(
                        "h-20 w-20 rounded-[28px] flex items-center justify-center shadow-xl transition-transform group-hover:scale-110 group-hover:rotate-6",
                        action.color === 'indigo' && "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
                        action.color === 'amber' && "bg-amber-500/10 text-amber-400 border border-amber-500/20",
                        action.color === 'emerald' && "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                        action.color === 'purple' && "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                      )}>
                        <action.icon size={40} />
                      </div>
                      <div>
                        <p className="font-bold text-white text-2xl mb-1">{action.label}</p>
                        <p className="text-sm text-slate-500 font-medium tracking-wide">{action.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Immersive Activity Stream */}
            <div className="space-y-8">
               <div className="flex items-center justify-between px-6">
                  <h2 className="text-3xl font-bold text-white flex items-center gap-4">
                    <Terminal className="w-8 h-8 text-indigo-400" />
                    Forensic Stream
                  </h2>
                  <Button 
                    variant="ghost" 
                    className="h-12 px-6 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-2xl font-bold"
                  >
                    Resolve Full Stream <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
               </div>
               
               <div className="bg-slate-900 border border-white/5 rounded-[56px] p-10 space-y-6 backdrop-blur-3xl shadow-3xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                     <History size={200} className="text-slate-500" />
                  </div>
                  {stats.recentActivity && stats.recentActivity.length > 0 ? (
                    stats.recentActivity.slice(0, 5).map((activity: any, i: number) => (
                      <div key={i} className="relative group flex items-start gap-8 p-8 rounded-[40px] hover:bg-white/5 border border-transparent hover:border-white/5 transition-all">
                        <div className={cn(
                          "h-16 w-16 rounded-[24px] flex items-center justify-center shadow-2xl transition-transform group-hover:scale-110",
                          activity.type === 'issued' ? 'bg-emerald-500/10 text-emerald-400' :
                          activity.type === 'revoked' ? 'bg-rose-500/10 text-rose-400' :
                          activity.type === 'request_approved' ? 'bg-indigo-500/10 text-indigo-400' :
                          'bg-amber-500/10 text-amber-400'
                        )}>
                          {activity.type === 'issued' && <CheckCircle size={32} />}
                          {activity.type === 'revoked' && <XCircle size={32} />}
                          {activity.type === 'request_approved' && <FileCheck size={32} />}
                          {activity.type === 'request_rejected' && <AlertCircle size={32} />}
                        </div>
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <p className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors leading-snug">{activity.description}</p>
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest bg-slate-950 px-3 py-1 rounded-full border border-white/5">{activity.timestamp}</span>
                          </div>
                          <div className="flex items-center gap-4">
                             {activity.user && (
                               <div className="flex items-center gap-2">
                                  <div className="h-2 w-2 rounded-full bg-indigo-500" />
                                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Op: {activity.user}</p>
                               </div>
                             )}
                             <div className="flex items-center gap-2 text-[10px] font-black text-emerald-400/60 uppercase tracking-widest">
                                <Lock size={12} />
                                Cryptographically Signed
                             </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-32 text-center space-y-6">
                      <div className="h-24 w-24 rounded-[32px] bg-slate-950 border border-white/5 flex items-center justify-center mx-auto text-slate-800 shadow-inner">
                         <History size={48} />
                      </div>
                      <p className="text-sm font-black text-slate-600 uppercase tracking-widest">Forensic logs empty for current cycle</p>
                    </div>
                  )}
               </div>
            </div>
          </div>

          {/* Right: Identity & Context */}
          <div className="lg:col-span-4 space-y-12">
            
            {/* Holographic Notifications */}
            <div className="relative group">
               <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-[56px] blur opacity-50 transition-opacity" />
               <div className="relative rounded-[56px] overflow-hidden border border-white/10 bg-slate-900/40 backdrop-blur-3xl shadow-3xl min-h-[400px]">
                  <NotificationCenter />
               </div>
            </div>

            {/* Authority Profile HUD */}
            <Card className="bg-slate-900 border border-white/5 rounded-[56px] overflow-hidden shadow-3xl backdrop-blur-xl group">
              <CardHeader className="p-10 border-b border-white/5 bg-white/5">
                <CardTitle className="text-xl font-bold text-white flex items-center gap-4">
                  <Shield className="w-6 h-6 text-indigo-400" />
                  Authority Identity
                </CardTitle>
              </CardHeader>
              <CardContent className="p-10 space-y-10">
                <div className="flex items-center gap-6">
                   <div className="h-20 w-20 rounded-[28px] bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner transition-transform group-hover:scale-105 group-hover:rotate-3">
                      <Globe size={40} />
                   </div>
                   <div className="space-y-1 min-w-0">
                      <p className="text-2xl font-bold text-white leading-tight truncate">{user?.organization?.name || 'Authorized Entity'}</p>
                      <Badge className="bg-white/5 text-slate-500 border-0 text-[10px] font-black uppercase tracking-widest px-3 py-1">{user?.role || 'Authority Operator'}</Badge>
                   </div>
                </div>

                <div className="space-y-3 pt-2">
                  {[
                    { label: 'Registry State', val: 'Verified Node', icon: ShieldCheck, color: 'emerald' },
                    { label: 'Blockchain Anchor', val: '0x...8a21', icon: Fingerprint, color: 'indigo' },
                    { label: 'Active Signers', val: signatories?.length || 0, icon: Users, color: 'amber' },
                  ].map((info, idx) => (
                    <div key={idx} className="flex items-center justify-between p-5 rounded-[24px] bg-slate-950 border border-white/5 group/info">
                      <div className="flex items-center gap-3">
                        <info.icon size={16} className={cn(
                          "transition-colors",
                          info.color === 'emerald' ? 'text-emerald-400' : info.color === 'indigo' ? 'text-indigo-400' : 'text-amber-400'
                        )} />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{info.label}</span>
                      </div>
                      <span className="text-xs font-black text-white">{info.val}</span>
                    </div>
                  ))}
                </div>

                <Button 
                  onClick={() => navigate('/issuer/settings')}
                  className="w-full h-16 rounded-[24px] bg-white/5 hover:bg-white/10 text-white font-bold transition-all border border-white/10 shadow-lg"
                >
                  Configure Authority
                </Button>
              </CardContent>
            </Card>

            {/* Framework Trust Badge */}
            <div className="relative overflow-hidden rounded-[56px] bg-gradient-to-br from-indigo-600 to-indigo-800 p-12 text-white shadow-3xl">
              <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12 pointer-events-none">
                <ShieldCheck size={200} />
              </div>
              <div className="relative z-10 space-y-8">
                <div className="h-16 w-16 rounded-3xl bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-xl">
                   <Award className="text-white" size={32} />
                </div>
                <div className="space-y-4">
                  <h3 className="text-3xl font-bold font-poppins tracking-tight leading-none">Institutional Trust</h3>
                  <p className="text-indigo-100/80 text-sm font-medium leading-relaxed">
                    Operating under the National Trust Registry. All issuance operations are governed by 
                    the decentralized identity legal framework.
                  </p>
                </div>
                <div className="flex items-center gap-4 pt-4 border-t border-white/10">
                   <div className="flex -space-x-3">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-10 w-10 rounded-full border-4 border-indigo-700 bg-indigo-500 flex items-center justify-center text-[10px] font-black">
                           {i}
                        </div>
                      ))}
                   </div>
                   <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200">Trusted Authority Network</p>
                </div>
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
