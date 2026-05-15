import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  BarChart3,
  Download,
  Filter,
  TrendingUp,
  Users,
  FileCheck,
  ShieldCheck,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  CheckCircle,
  Building2,
  PieChart,
  Activity,
  Zap,
  Globe,
  Lock,
  Cpu,
  Layers,
  ArrowRight,
  MoreVertical,
  Fingerprint,
  Smartphone,
  Eye,
  RefreshCw,
  Search,
  Settings,
  User
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Loader } from '@/shared/components/Loader';
import {
  useOverviewReport,
  useIssuerMetrics,
  useCredentialMetrics,
  useVerificationMetrics,
  useUserMetrics,
  useExportReport,
} from '@/modules/admin/features/reports';
import { cn } from '@/shared/utils/cn';

export function AdminReportsPage() {
  const [activeReport, setActiveReport] = useState('overview');
  const [dateRange, setDateRange] = useState({ start: '2024-05-01', end: '2024-05-10' });
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');

  // API Hooks
  const { data: overviewData, isLoading: overviewLoading } = useOverviewReport(dateRange.start, dateRange.end);
  const { data: issuerData, isLoading: issuerLoading } = useIssuerMetrics(dateRange.start, dateRange.end);
  const { data: credentialData, isLoading: credentialLoading } = useCredentialMetrics(dateRange.start, dateRange.end);
  const { data: verificationData, isLoading: verificationLoading } = useVerificationMetrics(dateRange.start, dateRange.end);
  const { data: userData, isLoading: userLoading } = useUserMetrics(dateRange.start, dateRange.end);
  const exportMutation = useExportReport();

  const handleExport = async () => {
    try {
      await exportMutation.mutateAsync({
        reportType: activeReport as any,
        format: exportFormat as any,
        dateFrom: dateRange.start,
        dateTo: dateRange.end,
      });
      setExportOpen(false);
      toast.success('Intelligence report exported');
    } catch (error) {
      // Error handled by mutation
    }
  };

  const StatCard = ({ icon: Icon, label, value, growth, trend, color }: any) => (
    <div className="relative group p-8 rounded-[40px] bg-slate-900 border border-white/5 hover:border-white/10 transition-all shadow-inner overflow-hidden">
       <div className={cn(
         "absolute top-0 right-0 p-8 opacity-5 pointer-events-none translate-x-4 translate-y-[-4px]",
         color === 'indigo' && "text-indigo-400",
         color === 'emerald' && "text-emerald-400",
         color === 'rose' && "text-rose-400",
         color === 'amber' && "text-amber-400"
       )}>
          <Icon size={80} />
       </div>
       <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</p>
             <div className={cn(
               "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black tracking-widest",
               trend === 'up' ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"
             )}>
                {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {growth}%
             </div>
          </div>
          <p className="text-4xl font-bold text-white tracking-tight">{value}</p>
       </div>
    </div>
  );

  if (overviewLoading || issuerLoading || credentialLoading || verificationLoading || userLoading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-slate-950">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <BarChart3 className="w-8 h-8 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Synthesizing Strategic Intelligence...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Reports Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <BarChart3 size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-12">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Strategic Intelligence Hub</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
                Platform <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-400">Analytics.</span>
              </h1>
              <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                Immersive performance metrics and ecosystem traceability. 
                Monitor authority growth, credential velocity, and verification throughput across the national framework.
              </p>
            </div>
            <div className="flex gap-4">
              <Button 
                onClick={() => setExportOpen(true)}
                className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg shadow-2xl shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
              >
                <Download className="w-6 h-6 mr-3 group-hover:translate-y-1 transition-transform" />
                Export Intelligence
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-12">
        
        {/* Forensic Filters HUD */}
        <Card className="bg-slate-900/50 border border-white/5 rounded-[48px] p-10 shadow-3xl backdrop-blur-3xl">
           <div className="flex flex-col xl:flex-row gap-8 items-end">
              <div className="flex-1 w-full space-y-3">
                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Temporal Window</Label>
                 <div className="flex items-center gap-4">
                    <div className="relative group flex-1">
                       <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                       <Input
                         type="date"
                         value={dateRange.start}
                         onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                         className="h-16 pl-16 rounded-[24px] bg-slate-950 border-white/5 text-white font-bold shadow-inner"
                       />
                    </div>
                    <span className="text-slate-600 font-bold">TO</span>
                    <div className="relative group flex-1">
                       <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                       <Input
                         type="date"
                         value={dateRange.end}
                         onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                         className="h-16 pl-16 rounded-[24px] bg-slate-950 border-white/5 text-white font-bold shadow-inner"
                       />
                    </div>
                 </div>
              </div>
              <div className="flex flex-wrap gap-3">
                 {[
                   { id: 'overview', label: 'Overview', icon: TrendingUp },
                   { id: 'issuers', label: 'Authorities', icon: Building2 },
                   { id: 'credentials', label: 'Assets', icon: FileCheck },
                   { id: 'verifications', label: 'Trust Events', icon: ShieldCheck },
                   { id: 'users', label: 'Identity Nodes', icon: Users },
                 ].map(report => (
                   <Button
                     key={report.id}
                     onClick={() => setActiveReport(report.id)}
                     className={cn(
                       "h-16 px-8 rounded-2xl font-bold transition-all flex items-center gap-3",
                       activeReport === report.id
                         ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                         : "bg-slate-950 border border-white/5 text-slate-400 hover:text-white"
                     )}
                   >
                      <report.icon size={18} />
                      {report.label}
                   </Button>
                 ))}
              </div>
           </div>
        </Card>

        {/* Intelligence Workspace */}
        <div className="space-y-12">
          
          {/* Overview Intelligence */}
          {activeReport === 'overview' && (
            <div className="space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <StatCard
                  icon={Building2}
                  label="Registered Authorities"
                  value={overviewData?.totalIssuers || 0}
                  growth={overviewData?.issuerGrowth || 0}
                  trend="up"
                  color="indigo"
                />
                <StatCard
                  icon={FileCheck}
                  label="Issued Credentials"
                  value={overviewData?.totalCredentials || 0}
                  growth={overviewData?.credentialGrowth || 0}
                  trend="up"
                  color="emerald"
                />
                <StatCard
                  icon={ShieldCheck}
                  label="Trust Handshakes"
                  value={overviewData?.totalVerifications || 0}
                  growth={overviewData?.verificationGrowth || 0}
                  trend="up"
                  color="amber"
                />
                <StatCard
                  icon={Users}
                  label="Active Identity Nodes"
                  value={overviewData?.activeUsers || 0}
                  growth={overviewData?.userGrowth || 0}
                  trend="up"
                  color="indigo"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                 {[
                   { label: 'Infrastructure Uptime', val: overviewData?.platformHealth?.uptime || 99.9, unit: '%', icon: Activity, color: 'emerald', status: 'Optimal' },
                   { label: 'Avg API Latency', val: overviewData?.platformHealth?.averageResponseTime || 245, unit: 'ms', icon: Zap, color: 'indigo', status: 'Nominal' },
                   { label: 'Signal Error Rate', val: overviewData?.platformHealth?.errorRate || 0.2, unit: '%', icon: AlertCircle, color: 'rose', status: 'Secure' },
                 ].map((metric, i) => (
                   <Card key={i} className="bg-slate-900 border border-white/5 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-xl group">
                      <CardContent className="p-10 space-y-6">
                         <div className="flex items-center justify-between">
                            <div className={cn(
                              "h-14 w-14 rounded-2xl flex items-center justify-center border",
                              metric.color === 'emerald' && "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                              metric.color === 'indigo' && "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
                              metric.color === 'rose' && "bg-rose-500/10 text-rose-400 border-rose-500/20"
                            )}>
                               <metric.icon size={28} />
                            </div>
                            <Badge className={cn(
                              "text-[10px] font-black px-3 py-1 border-0 shadow-lg",
                              metric.color === 'emerald' && "bg-emerald-500/10 text-emerald-400",
                              metric.color === 'indigo' && "bg-indigo-500/10 text-indigo-400",
                              metric.color === 'rose' && "bg-rose-500/10 text-rose-400"
                            )}>{metric.status}</Badge>
                         </div>
                         <div className="space-y-1">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{metric.label}</p>
                            <div className="flex items-baseline gap-1">
                               <p className="text-4xl font-bold text-white">{metric.val}</p>
                               <span className="text-xs font-bold text-slate-500">{metric.unit}</span>
                            </div>
                         </div>
                      </CardContent>
                   </Card>
                 ))}
              </div>
            </div>
          )}

          {/* Authorities Intelligence */}
          {activeReport === 'issuers' && (
            <div className="space-y-12">
               <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                 {[
                   { label: 'Pending Registry', val: issuerData?.pending || 0, color: 'amber' },
                   { label: 'Authorized Issuers', val: issuerData?.approved || 0, color: 'emerald' },
                   { label: 'Revoked Access', val: issuerData?.revoked || 0, color: 'rose' },
                   { label: 'Suspended Nodes', val: issuerData?.suspended || 0, color: 'slate' },
                 ].map((stat, i) => (
                   <Card key={i} className="bg-slate-900/50 border border-white/5 rounded-[40px] p-8 shadow-inner">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{stat.label}</p>
                      <p className={cn(
                        "text-4xl font-bold",
                        stat.color === 'amber' && "text-amber-400",
                        stat.color === 'emerald' && "text-emerald-400",
                        stat.color === 'rose' && "text-rose-400",
                        stat.color === 'slate' && "text-slate-400"
                      )}>{stat.val}</p>
                   </Card>
                 ))}
               </div>

               <Card className="bg-slate-900 border border-white/5 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-3xl">
                  <CardHeader className="p-10 border-b border-white/5 bg-white/5">
                     <CardTitle className="text-2xl font-bold text-white flex items-center gap-4">
                        <Building2 className="w-7 h-7 text-indigo-400" />
                        Top Velocity Authorities
                     </CardTitle>
                  </CardHeader>
                  <CardContent className="p-10">
                     <div className="space-y-6">
                        {issuerData?.topIssuers?.map((issuer: any, i: number) => (
                          <div key={issuer.id} className="relative group p-8 rounded-[32px] bg-slate-950 border border-white/5 hover:border-white/10 transition-all flex flex-col md:flex-row items-center justify-between gap-8">
                             <div className="flex items-center gap-6 flex-1 min-w-0">
                                <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 font-black text-xl">
                                   {i + 1}
                                </div>
                                <div className="space-y-1">
                                   <p className="font-bold text-white text-lg">{issuer.name}</p>
                                   <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                                      <span className="flex items-center gap-2"><FileCheck size={14} className="text-slate-600" /> {issuer.credentials} Credentials</span>
                                      <span className="flex items-center gap-2"><ShieldCheck size={14} className="text-slate-600" /> {issuer.verifications} Verifications</span>
                                   </div>
                                </div>
                             </div>
                             <div className="h-2 w-32 bg-slate-900 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500 rounded-full" style={{ width: '85%' }} />
                             </div>
                          </div>
                        ))}
                     </div>
                  </CardContent>
               </Card>
            </div>
          )}

          {/* Assets Intelligence */}
          {activeReport === 'credentials' && (
            <div className="space-y-12">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[
                    { label: 'Active Tokens', val: credentialData?.active || 0, color: 'emerald' },
                    { label: 'Revoked Protocol', val: credentialData?.revoked || 0, color: 'rose' },
                    { label: 'Expired Lifecycle', val: credentialData?.expired || 0, color: 'amber' },
                  ].map((stat, i) => (
                    <Card key={i} className="bg-slate-900 border border-white/5 rounded-[40px] p-8 shadow-3xl text-center">
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">{stat.label}</p>
                       <p className={cn("text-5xl font-bold", stat.color === 'emerald' ? "text-emerald-400" : stat.color === 'rose' ? "text-rose-400" : "text-amber-400")}>{stat.val}</p>
                    </Card>
                  ))}
               </div>

               <Card className="bg-slate-900 border border-white/5 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-3xl">
                  <CardHeader className="p-10 border-b border-white/5 bg-white/5">
                     <CardTitle className="text-2xl font-bold text-white flex items-center gap-4">
                        <Layers className="w-7 h-7 text-indigo-400" />
                        Credential Classification Matrix
                     </CardTitle>
                  </CardHeader>
                  <CardContent className="p-10 space-y-8">
                     {credentialData?.byType?.map((type: any, i: number) => (
                       <div key={i} className="space-y-4">
                          <div className="flex items-center justify-between px-2">
                             <span className="font-bold text-white text-lg">{type.type}</span>
                             <Badge className="bg-indigo-600/20 text-indigo-400 border-0 px-4 py-1 font-black text-[10px] tracking-widest">{type.count} ({type.percentage}%)</Badge>
                          </div>
                          <div className="w-full bg-slate-950 rounded-full h-4 p-1 border border-white/5">
                             <div
                               className="bg-gradient-to-r from-indigo-600 to-purple-500 h-full rounded-full shadow-[0_0_12px_rgba(79,70,229,0.4)]"
                               style={{ width: `${type.percentage}%` }}
                             />
                          </div>
                       </div>
                     ))}
                  </CardContent>
               </Card>
            </div>
          )}

          {/* Verification Reports */}
          {activeReport === 'verifications' && (
            <div className="space-y-12">
               <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  {[
                    { label: 'Authorized Trust', val: verificationData?.successful || 0, color: 'emerald', icon: ShieldCheck },
                    { label: 'Integrity Failure', val: verificationData?.failed || 0, color: 'rose', icon: AlertCircle },
                    { label: 'Efficiency Index', val: `${verificationData?.successRate || 0}%`, color: 'indigo', icon: Zap },
                    { label: 'Resolution Latency', val: verificationData?.averageTime || '0.8s', color: 'slate', icon: Activity },
                  ].map((stat, i) => (
                    <Card key={i} className="bg-slate-900 border border-white/5 rounded-[40px] p-8 shadow-inner text-center">
                       <stat.icon className={cn("w-6 h-6 mx-auto mb-4", stat.color === 'emerald' ? "text-emerald-400" : stat.color === 'rose' ? "text-rose-400" : "text-indigo-400")} />
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
                       <p className={cn("text-3xl font-bold", stat.color === 'emerald' ? "text-emerald-400" : stat.color === 'rose' ? "text-rose-400" : "text-white")}>{stat.val}</p>
                    </Card>
                  ))}
               </div>

               <Card className="bg-slate-900 border border-white/5 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-3xl">
                  <CardHeader className="p-10 border-b border-white/5 bg-white/5">
                     <CardTitle className="text-2xl font-bold text-white flex items-center gap-4">
                        <Fingerprint className="w-7 h-7 text-indigo-400" />
                        Verification Service Points
                     </CardTitle>
                  </CardHeader>
                  <CardContent className="p-10">
                     <div className="space-y-4">
                        {verificationData?.byVerifier?.map((verifier: any) => (
                          <div key={verifier.id} className="p-6 rounded-[32px] bg-slate-950 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
                             <div className="flex items-center gap-4 flex-1">
                                <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                                   <Globe size={20} />
                                </div>
                                <div>
                                   <p className="font-bold text-white">{verifier.name}</p>
                                   <p className="text-xs text-slate-500">{verifier.verifications} Global Requests</p>
                                </div>
                             </div>
                             <div className="flex items-center gap-8">
                                <div className="text-right">
                                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Trust Score</p>
                                   <p className="text-xl font-bold text-emerald-400">{verifier.successRate}%</p>
                                </div>
                                <div className="h-10 w-px bg-white/5" />
                                <Button variant="ghost" className="h-10 w-10 p-0 rounded-lg text-slate-600 hover:text-white">
                                   <MoreVertical size={18} />
                                </Button>
                             </div>
                          </div>
                        ))}
                     </div>
                  </CardContent>
               </Card>
            </div>
          )}

          {/* Identity Hub Reports */}
          {activeReport === 'users' && (
            <div className="space-y-12">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 {[
                   { label: 'Active Cycle (Today)', val: userData?.activeToday || 0, color: 'indigo', icon: Activity },
                   { label: 'Active Cycle (7D)', val: userData?.activeThisWeek || 0, color: 'emerald', icon: TrendingUp },
                   { label: 'Global Registry Size', val: (userData?.holders || 0) + (userData?.issuers || 0) + (userData?.verifiers || 0), color: 'slate', icon: Globe },
                 ].map((stat, i) => (
                   <Card key={i} className="bg-slate-900 border border-white/5 rounded-[40px] p-10 shadow-3xl group overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none translate-x-4 translate-y-[-4px]">
                        <stat.icon size={80} className={cn(stat.color === 'indigo' ? "text-indigo-400" : "text-emerald-400")} />
                      </div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">{stat.label}</p>
                      <p className="text-5xl font-bold text-white tracking-tight">{stat.val}</p>
                   </Card>
                 ))}
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 {[
                   { role: 'Credential Holders', count: userData?.holders || 0, icon: User, color: 'indigo' },
                   { role: 'Trust Authorities', count: userData?.issuers || 0, icon: Building2, color: 'emerald' },
                   { role: 'Verification Nodes', count: userData?.verifiers || 0, icon: ShieldCheck, color: 'amber' },
                   { role: 'Core Administrators', count: userData?.admins || 0, icon: Lock, color: 'rose' },
                 ].map((item, i) => (
                   <div key={i} className="p-8 rounded-[40px] bg-slate-900 border border-white/5 flex items-center justify-between group hover:bg-slate-800/50 transition-all">
                      <div className="flex items-center gap-6">
                         <div className={cn(
                           "h-16 w-16 rounded-2xl flex items-center justify-center border",
                           item.color === 'indigo' && "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
                           item.color === 'emerald' && "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                           item.color === 'amber' && "bg-amber-500/10 text-amber-400 border-amber-500/20",
                           item.color === 'rose' && "bg-rose-500/10 text-rose-400 border-rose-500/20"
                         )}>
                            <item.icon size={32} />
                         </div>
                         <h4 className="text-xl font-bold text-white">{item.role}</h4>
                      </div>
                      <p className="text-3xl font-black text-white/20 group-hover:text-white transition-colors">{item.count}</p>
                   </div>
                 ))}
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Modern Holographic Export Dialog */}
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="max-w-md bg-slate-900 border border-white/10 rounded-[40px] shadow-3xl backdrop-blur-3xl overflow-hidden p-0 font-poppins">
           <div className="bg-indigo-600 p-8 text-white relative">
              <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
                 <Download size={80} />
              </div>
              <DialogHeader className="relative z-10">
                 <DialogTitle className="text-2xl font-bold tracking-tight">Intelligence Export</DialogTitle>
                 <DialogDescription className="text-indigo-100/70 font-medium">Coordinate the extraction of strategic data assets.</DialogDescription>
              </DialogHeader>
           </div>
           <div className="p-8 space-y-8">
              <div className="space-y-4">
                 <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Extraction Format</Label>
                 <select
                   value={exportFormat}
                   onChange={(e) => setExportFormat(e.target.value)}
                   className="w-full h-16 px-6 bg-slate-950 border border-white/5 rounded-2xl text-white font-bold outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all appearance-none"
                 >
                   <option value="pdf">Forensic PDF Document</option>
                   <option value="csv">Standard CSV Spreadsheet</option>
                   <option value="excel">Institutional Excel Workbook</option>
                   <option value="json">Raw JSON Data Stream</option>
                 </select>
              </div>
              <div className="p-6 rounded-3xl bg-slate-950 border border-white/5 space-y-2 shadow-inner">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Selected Window</p>
                 <p className="text-sm font-bold text-indigo-300">
                    {new Date(dateRange.start).toLocaleDateString()} — {new Date(dateRange.end).toLocaleDateString()}
                 </p>
              </div>
              <div className="flex gap-4">
                 <Button variant="outline" onClick={() => setExportOpen(false)} className="flex-1 h-14 rounded-2xl border-white/5 bg-white/5 text-white font-bold">Abort</Button>
                 <Button
                   onClick={handleExport}
                   disabled={exportMutation.isPending}
                   className="flex-1 h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/20"
                 >
                    {exportMutation.isPending ? 'Extracting...' : 'Initiate Extraction'}
                 </Button>
              </div>
           </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
