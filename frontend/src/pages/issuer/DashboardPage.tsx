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
  const [isAddSignatoryOpen, setIsAddSignatoryOpen] = useState(false);
  const [greeting, setGreeting] = useState('Welcome back');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  if (isLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-gray-50">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Cpu className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-gray-500 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Initializing Authority Node...
        </p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
       <div className="max-w-md w-full bg-white border border-gray-100 rounded-[48px] p-12 text-center space-y-8 shadow-3xl backdrop-blur-xl">
          <div className="h-24 w-24 rounded-[32px] bg-rose-500/10 flex items-center justify-center mx-auto text-rose-500 border border-rose-500/20 shadow-inner">
            <AlertCircle size={48} />
          </div>
          <div className="space-y-3">
            <h2 className="text-3xl font-bold text-gray-900 font-poppins tracking-tight">Sync Failure</h2>
            <p className="text-gray-400 text-sm font-medium leading-relaxed">{error}</p>
          </div>
          <Button 
            onClick={() => window.location.reload()}
            className="w-full h-16 bg-indigo-600 hover:bg-indigo-500 text-gray-900 rounded-[24px] font-bold text-lg shadow-xl shadow-indigo-600/20 transition-all active:scale-95"
          >
            Retry Handshake
          </Button>
       </div>
    </div>
  );

  if (!stats) return null;

  return (
    <div className="min-h-screen bg-gray-50 font-poppins  pb-32 space-y-16">
      
      {/* Authority Command Center HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-white border-b border-gray-200 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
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

              <div className="space-y-4">
                <h1 className="text-3xl lg:text-5xl font-bold text-gray-900 tracking-tight">
                  {greeting}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-indigo-400 to-purple-600">{user?.organization?.name || 'Authority'}.</span>
                </h1>
                <p className="text-gray-500 text-base lg:text-lg leading-relaxed max-w-2xl">
                  Unified command interface for credential orchestration. Manage authority signatures, 
                  asynchronous issuance queues, and institutional trust metrics.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <Button 
                  onClick={() => navigate('/issuer/issue')}
                  className="h-14 px-8 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold text-base shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
                >
                  <Plus className="w-5 h-5 mr-2.5 group-hover:rotate-90 transition-transform duration-300" />
                  Initiate Issuance
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate('/issuer/requests')}
                  className="h-14 px-8 rounded-2xl border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold text-base backdrop-blur-xl transition-all"
                >
                  <Clock className="w-5 h-5 mr-2.5" />
                  Queue: {stats.pendingRequests || 0}
                </Button>
              </div>
            </div>

            {/* Immersive Performance HUD */}
            <div className="flex-shrink-0 relative hidden lg:block">
               <div className="absolute -inset-8 bg-indigo-500/10 rounded-full blur-3xl" />
               <div className="relative flex flex-col items-center gap-6 bg-gray-50/40 p-8 rounded-3xl border border-gray-200 backdrop-blur-3xl shadow-inner min-w-[280px]">
                  <div className="relative h-36 w-36">
                    <svg className="h-full w-full transform -rotate-90">
                      <circle cx="72" cy="72" r="64" className="stroke-white/5 fill-none" strokeWidth="10" />
                      <circle
                        cx="72" cy="72" r="64"
                        className="stroke-indigo-500 fill-none transition-all duration-[2000ms] ease-in-out"
                        strokeWidth="10"
                        strokeDasharray="402"
                        strokeDashoffset={402 - (402 * 94) / 100}
                        strokeLinecap="round"
                        style={{ filter: 'drop-shadow(0 0 10px rgba(99, 102, 241, 0.5))' }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-black text-gray-900">94%</span>
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">Health Index</span>
                    </div>
                  </div>
                  <div className="text-center space-y-2 w-full">
                    <div className="flex items-center justify-between px-2">
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Core Status</p>
                       <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1.5">
                          <Activity size={10} className="animate-pulse" />
                          Optimal
                       </p>
                    </div>
                    <div className="h-1.5 w-full bg-gray-50 rounded-full overflow-hidden">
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Issued Assets', val: stats.totalCredentials || 0, icon: FileText, color: 'indigo', trend: 'up', growth: '12%' },
            { label: 'Active Registry', val: stats.activeCredentials || 0, icon: CheckCircle, color: 'emerald', trend: 'up', growth: '08%' },
            { label: 'Revoked Nodes', val: stats.revokedCredentials || 0, icon: XCircle, color: 'rose', trend: 'down', growth: '02%' },
            { label: 'Pipeline Queue', val: stats.pendingRequests || 0, icon: Clock, color: 'amber', trend: 'up', growth: '05%' },
          ].map((item, idx) => (
            <div key={idx} className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-white/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative h-full bg-white/80 border border-gray-100 rounded-2xl p-6 hover:bg-gray-50 transition-all shadow-lg backdrop-blur-xl">
                <div className="flex items-start justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{item.label}</p>
                       <div className={cn(
                         "flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-black tracking-widest",
                         item.trend === 'up' ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
                       )}>
                          {item.trend === 'up' ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                          {item.growth}
                       </div>
                    </div>
                    <p className="text-3xl font-bold text-gray-900 tracking-tighter">{item.val}</p>
                    <div className="flex items-center gap-2">
                       <div className="h-1 w-12 bg-gray-50 rounded-full overflow-hidden">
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
                    "h-12 w-12 rounded-xl flex items-center justify-center transition-all group-hover:scale-110 group-hover:rotate-3 shadow-inner",
                    item.color === 'indigo' && "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
                    item.color === 'emerald' && "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                    item.color === 'rose' && "bg-rose-500/10 text-rose-400 border border-rose-500/20",
                    item.color === 'amber' && "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  )}>
                    <item.icon size={22} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Authority Operations Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Operational HUB */}
          <div className="lg:col-span-8 space-y-10">
            
            {/* Quick Control Matrix */}
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <div className="space-y-1">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <Zap className="w-6 h-6 text-amber-400" />
                    Protocol Matrix
                  </h2>
                  <p className="text-xs text-gray-400 font-medium">Institutional operation direct-access endpoints</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  { label: 'Issuance Core', desc: 'Secure asset generation', icon: Plus, path: '/issuer/issue', color: 'indigo' },
                  { label: 'Asynchronous Queue', desc: `${stats.pendingRequests || 0} items processing`, icon: Clock, path: '/issuer/requests', color: 'amber' },
                  { label: 'Institutional Registry', desc: 'Global asset directory', icon: FileText, path: '/issuer/credentials', color: 'emerald' },
                  { label: 'Intelligence Reports', desc: 'Throughput & Audit metrics', icon: BarChart3, path: '/issuer/reports', color: 'purple' },
                ].map((action, i) => (
                  <button
                    key={i}
                    onClick={() => navigate(action.path)}
                    className="group relative bg-white/80 border border-gray-100 rounded-2xl p-6 text-left hover:bg-gray-50 transition-all hover:scale-[1.02] active:scale-95 shadow-md backdrop-blur-3xl overflow-hidden"
                  >
                    <div className={cn(
                      "absolute top-0 right-0 p-8 opacity-5 pointer-events-none translate-x-4 translate-y-[-4px]",
                      action.color === 'indigo' && "text-indigo-400",
                      action.color === 'amber' && "text-amber-400",
                      action.color === 'emerald' && "text-emerald-400",
                      action.color === 'purple' && "text-purple-400"
                    )}>
                      <action.icon size={100} />
                    </div>
                    <div className="relative z-10 space-y-4">
                      <div className={cn(
                        "h-12 w-12 rounded-xl flex items-center justify-center shadow-md transition-transform group-hover:scale-110 group-hover:rotate-6",
                        action.color === 'indigo' && "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
                        action.color === 'amber' && "bg-amber-500/10 text-amber-400 border border-amber-500/20",
                        action.color === 'emerald' && "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                        action.color === 'purple' && "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                      )}>
                        <action.icon size={24} />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-lg mb-0.5">{action.label}</p>
                        <p className="text-xs text-gray-400 font-medium tracking-wide">{action.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Immersive Activity Stream */}
            <div className="space-y-6">
               <div className="flex items-center justify-between px-2">
                  <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                    <Terminal className="w-6 h-6 text-indigo-400" />
                    Forensic Stream
                  </h2>
                  <Button 
                    variant="ghost" 
                    className="h-10 px-4 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-xl font-bold text-sm"
                  >
                    Resolve Full Stream <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
               </div>
               
               <div className="bg-white border border-gray-100 rounded-2xl p-6 space-y-4 backdrop-blur-3xl shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                     <History size={120} className="text-gray-400" />
                  </div>
                  {stats.recentActivity && stats.recentActivity.length > 0 ? (
                    stats.recentActivity.slice(0, 5).map((activity: any, i: number) => (
                       <div key={i} className="relative group flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all">
                        <div className={cn(
                          "h-12 w-12 rounded-xl flex items-center justify-center shadow-md transition-transform group-hover:scale-110",
                          activity.type === 'issued' ? 'bg-emerald-500/10 text-emerald-400' :
                          activity.type === 'revoked' ? 'bg-rose-500/10 text-rose-400' :
                          activity.type === 'request_approved' ? 'bg-indigo-500/10 text-indigo-400' :
                          'bg-amber-500/10 text-amber-400'
                        )}>
                          {activity.type === 'issued' && <CheckCircle size={24} />}
                          {activity.type === 'revoked' && <XCircle size={24} />}
                          {activity.type === 'request_approved' && <FileCheck size={24} />}
                          {activity.type === 'request_rejected' && <AlertCircle size={24} />}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                            <p className="text-base font-bold text-gray-900 group-hover:text-indigo-400 transition-colors leading-snug">{activity.description}</p>
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">{activity.timestamp}</span>
                          </div>
                          <div className="flex items-center gap-3">
                             {activity.user && (
                               <div className="flex items-center gap-1.5">
                                  <div className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Op: {activity.user}</p>
                               </div>
                             )}
                             <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-500/60 uppercase tracking-widest">
                                <Lock size={10} />
                                Cryptographically Signed
                             </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-20 text-center space-y-4">
                      <div className="h-16 w-16 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center mx-auto text-indigo-400 shadow-inner">
                         <History size={32} />
                      </div>
                      <p className="text-xs font-black text-slate-600 uppercase tracking-widest">Forensic logs empty for current cycle</p>
                    </div>
                  )}
               </div>
            </div>
          </div>

          {/* Right: Identity & Context */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Holographic Notifications */}
            <div className="relative group">
               <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-2xl blur opacity-50 transition-opacity" />
               <div className="relative rounded-2xl overflow-hidden border border-gray-200 bg-white/40 backdrop-blur-3xl shadow-lg min-h-[360px]">
                  <NotificationCenter />
               </div>
            </div>

            {/* Authority Profile HUD */}
            <Card className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-lg backdrop-blur-xl group">
              <CardHeader className="p-6 border-b border-gray-100 bg-gray-50">
                <CardTitle className="text-lg font-bold text-gray-900 flex items-center gap-3">
                  <Shield className="w-5 h-5 text-indigo-400" />
                  Authority Identity
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="flex items-center gap-4">
                   <div className="h-14 w-14 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner transition-transform group-hover:scale-105 group-hover:rotate-3">
                      <Globe size={28} />
                   </div>
                   <div className="space-y-0.5 min-w-0">
                      <p className="text-xl font-bold text-gray-900 leading-tight truncate">{user?.organization?.name || 'Authorized Entity'}</p>
                      <Badge className="bg-gray-50 text-gray-400 border-0 text-[10px] font-black uppercase tracking-widest px-2 py-0.5">{user?.role || 'Authority Operator'}</Badge>
                   </div>
                </div>

                <div className="space-y-2 pt-1">
                  {[
                    { label: 'Registry State', val: 'Verified Node', icon: ShieldCheck, color: 'emerald' },
                    { label: 'Blockchain Anchor', val: '0x...8a21', icon: Fingerprint, color: 'indigo' },
                    { label: 'Active Signers', val: signatories?.length || 0, icon: Users, color: 'amber' },
                  ].map((info, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100 group/info">
                      <div className="flex items-center gap-2">
                        <info.icon size={14} className={cn(
                          "transition-colors",
                          info.color === 'emerald' ? 'text-emerald-400' : info.color === 'indigo' ? 'text-indigo-400' : 'text-amber-400'
                        )} />
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{info.label}</span>
                      </div>
                      <span className="text-xs font-black text-gray-900">{info.val}</span>
                    </div>
                  ))}
                </div>

                <Button 
                  onClick={() => navigate('/issuer/settings')}
                  className="w-full h-12 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold transition-all border border-gray-200 shadow-sm"
                >
                  Configure Authority
                </Button>
              </CardContent>
            </Card>

            {/* Framework Trust Badge */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 text-gray-900 shadow-lg">
              <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 pointer-events-none">
                <ShieldCheck size={140} />
              </div>
              <div className="relative z-10 space-y-6">
                <div className="h-12 w-12 rounded-xl bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-md">
                   <Award className="text-gray-900" size={24} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold font-poppins tracking-tight leading-none">Institutional Trust</h3>
                  <p className="text-indigo-100/80 text-xs font-medium leading-relaxed">
                    Operating under the National Trust Registry. All issuance operations are governed by 
                    the decentralized identity legal framework.
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-indigo-500/30">
                   <div className="flex -space-x-2">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-7 w-7 rounded-full border-2 border-indigo-700 bg-indigo-500 flex items-center justify-center text-[8px] font-black">
                           {i}
                        </div>
                      ))}
                   </div>
                   <p className="text-[9px] font-black uppercase tracking-widest text-indigo-200">Trusted Authority Network</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <AddSignatoryDialog open={isAddSignatoryOpen} onOpenChange={setIsAddSignatoryOpen} />
    </div>
  );
}
