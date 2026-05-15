import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Building2, 
  Users, 
  FileCheck, 
  TrendingUp, 
  UserCheck, 
  FileText, 
  BarChart3, 
  CheckCircle, 
  XCircle, 
  Lock, 
  Unlock, 
  Search, 
  ShieldCheck, 
  Sparkles, 
  ChevronRight, 
  AlertCircle, 
  Zap, 
  Award,
  Activity,
  Globe,
  Fingerprint,
  Cpu,
  Shield,
  Layers,
  ArrowRight,
  SearchCheck,
  ZapOff,
  MoreVertical,
  History,
  Terminal,
  Server,
  Network,
  Database,
  LockKeyhole,
  Briefcase,
  Mail,
  Phone,
  Clock
} from 'lucide-react';
import { 
  useDashboardStats,
  usePendingIssuers,
  useApprovedIssuers,
  useRevokedIssuers,
  useApproveIssuer,
  useRevokeIssuer,
  useCredentials,
  useVerificationLogs,
  useDashboardUsers,
  useSuspendUser,
  useReactivateUser
} from '@/modules/admin/features/dashboard';
import { Loader } from '@/shared/components/Loader';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { cn } from '@/shared/utils/cn';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('issuers');
  const [selectedIssuer, setSelectedIssuer] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [revocationReason, setRevocationReason] = useState('');
  const [suspensionReason, setSuspensionReason] = useState('');
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
  const [revocationDialogOpen, setRevocationDialogOpen] = useState(false);
  const [suspensionDialogOpen, setSuspensionDialogOpen] = useState(false);
  const [credentialSearch, setCredentialSearch] = useState('');
  const [verificationSearch, setVerificationSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // Queries
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: pendingIssuersData } = usePendingIssuers();
  const { data: approvedIssuersData } = useApprovedIssuers();
  const { data: revokedIssuersData } = useRevokedIssuers();
  const { data: credentialsData } = useCredentials();
  const { data: verificationsData } = useVerificationLogs();
  const { data: usersData } = useDashboardUsers();

  // Mutations
  const approveIssuerMutation = useApproveIssuer();
  const revokeIssuerMutation = useRevokeIssuer();
  const suspendUserMutation = useSuspendUser();
  const reactivateUserMutation = useReactivateUser();

  const handleApproveIssuer = async () => {
    if (!selectedIssuer || !approvalNotes.trim()) {
      toast.error('Please enter approval notes');
      return;
    }
    try {
      await approveIssuerMutation.mutateAsync({
        issuerId: selectedIssuer.id,
        notes: approvalNotes
      });
      toast.success('Issuer approved successfully');
      setApprovalDialogOpen(false);
      setSelectedIssuer(null);
      setApprovalNotes('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to approve issuer');
    }
  };

  const handleRevokeIssuer = async () => {
    if (!selectedIssuer || !revocationReason.trim()) {
      toast.error('Please enter revocation reason');
      return;
    }
    try {
      await revokeIssuerMutation.mutateAsync({
        issuerId: selectedIssuer.id,
        reason: revocationReason
      });
      toast.success('Issuer revoked successfully');
      setRevocationDialogOpen(false);
      setSelectedIssuer(null);
      setRevocationReason('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to revoke issuer');
    }
  };

  const handleSuspendUser = async () => {
    if (!selectedUser || !suspensionReason.trim()) {
      toast.error('Please enter suspension reason');
      return;
    }
    try {
      await suspendUserMutation.mutateAsync({
        userId: selectedUser.id,
        reason: suspensionReason
      });
      toast.success('User suspended successfully');
      setSuspensionDialogOpen(false);
      setSelectedUser(null);
      setSuspensionReason('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to suspend user');
    }
  };

  const handleReactivateUser = async (userId: string) => {
    try {
      await reactivateUserMutation.mutateAsync(userId);
      toast.success('User reactivated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to reactivate user');
    }
  };

  if (statsLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-gray-50">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Cpu className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-gray-500 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Synchronizing Registry Command Center...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Global Registry Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 group-hover:opacity-70 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-white border-b border-gray-200 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Globe size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16">
              <div className="space-y-8 max-w-3xl">
                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                    <ShieldCheck className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Root Authority Active</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Nodes Operational</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 tracking-tight leading-[1.1]">
                    Registry <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-300 to-purple-400">Command.</span>
                  </h1>
                  <p className="text-gray-500 text-xl font-medium leading-relaxed max-w-2xl">
                    Global oversight and orchestration of the Digital Identity Ecosystem. 
                    Monitor authority nodes, verify institutional trust, and maintain registry integrity.
                  </p>
                </div>

                <div className="flex flex-wrap gap-5">
                  <Button 
                    onClick={() => navigate('/admin/organizations')}
                    className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold text-lg shadow-2xl shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
                  >
                    <Building2 className="w-6 h-6 mr-3 group-hover:rotate-12 transition-transform duration-300" />
                    Manage Organizations
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => navigate('/admin/audit')}
                    className="h-16 px-10 rounded-[24px] border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold text-lg backdrop-blur-xl transition-all"
                  >
                    <History className="w-6 h-6 mr-3" />
                    Forensic Logs
                  </Button>
                </div>
              </div>

              {/* System Health Pulse HUD */}
              <div className="flex-shrink-0 relative">
                 <div className="absolute -inset-8 bg-indigo-500/5 rounded-full blur-2xl" />
                 <div className="relative flex flex-col items-center gap-6 bg-slate-800/30 p-10 rounded-[48px] border border-gray-100 backdrop-blur-2xl shadow-inner min-w-[300px]">
                    <div className="relative h-44 w-44">
                      <svg className="h-full w-full transform -rotate-90">
                        <circle cx="88" cy="88" r="80" className="stroke-slate-800/50 fill-none" strokeWidth="12" />
                        <circle
                          cx="88" cy="88" r="80"
                          className="stroke-indigo-500 fill-none transition-all duration-[2000ms] ease-in-out"
                          strokeWidth="12"
                          strokeDasharray="502"
                          strokeDashoffset={502 - (502 * 99) / 100}
                          strokeLinecap="round"
                          style={{ filter: 'drop-shadow(0 0 10px rgba(99, 102, 241, 0.4))' }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-4xl font-black text-gray-900">99.9%</span>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Core Integrity</span>
                      </div>
                    </div>
                    <div className="text-center space-y-1">
                      <p className="text-sm font-bold text-gray-900 flex items-center justify-center gap-2">
                         <Network className="w-4 h-4 text-emerald-400" />
                         Distributed Sync OK
                      </p>
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest animate-pulse tracking-[0.3em]">Live System Telemetry</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-12">
        
        {/* Immersive Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Authorized Issuers', val: stats?.issuers || 0, icon: Building2, color: 'indigo', sub: 'Verified Authorities' },
            { label: 'Platform Users', val: stats?.users?.total || 0, icon: Users, color: 'emerald', sub: 'Ecosystem Participants' },
            { label: 'Active Credentials', val: stats?.credentials?.total || 0, icon: FileCheck, color: 'violet', sub: 'Secured Assets' },
            { label: 'Trust Handshakes', val: stats?.verifications?.total || 0, icon: ShieldCheck, color: 'amber', sub: 'Verifications Logged' },
          ].map((item, idx) => (
            <div key={idx} className="group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-b from-white/10 to-transparent rounded-[32px] opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative h-full bg-white/80 border border-gray-100 rounded-[32px] p-8 hover:bg-gray-50 transition-all shadow-lg backdrop-blur-md">
                <div className="flex items-start justify-between">
                  <div className="space-y-3">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{item.label}</p>
                    <p className="text-4xl font-bold text-gray-900 font-poppins">{item.val}</p>
                    <p className="text-xs font-medium text-gray-500">{item.sub}</p>
                  </div>
                  <div className={cn(
                    "h-14 w-14 rounded-2xl flex items-center justify-center transition-all group-hover:scale-110 group-hover:rotate-3 shadow-lg",
                    item.color === 'indigo' && "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
                    item.color === 'emerald' && "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                    item.color === 'violet' && "bg-violet-500/10 text-violet-400 border border-violet-500/20",
                    item.color === 'amber' && "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  )}>
                    <item.icon size={28} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* System Management Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Column: Management Hub */}
          <div className="lg:col-span-8 space-y-12">
            
            {/* Orchestration Tabs */}
            <Card className="bg-white/80 border border-gray-100 rounded-[48px] overflow-hidden shadow-3xl backdrop-blur-3xl">
              <CardHeader className="p-10 border-b border-gray-100 bg-gray-50">
                 <div className="flex items-center justify-between">
                    <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-4">
                       <Cpu className="w-7 h-7 text-indigo-400" />
                       Ecosystem Orchestration
                    </CardTitle>
                    <Badge variant="outline" className="text-[10px] font-black border-indigo-500/30 text-indigo-400 px-3 py-1 uppercase tracking-widest">Live Engine</Badge>
                 </div>
              </CardHeader>
              <CardContent className="p-10">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-4 bg-gray-50 p-1.5 rounded-[24px] h-16 border border-gray-100">
                    {[
                      { val: 'issuers', label: 'Authorities', icon: Building2 },
                      { val: 'credentials', label: 'Assets', icon: FileCheck },
                      { val: 'verifications', label: 'Verifications', icon: ShieldCheck },
                      { val: 'users', label: 'Identity', icon: Users },
                    ].map(tab => (
                      <TabsTrigger 
                        key={tab.val} 
                        value={tab.val}
                        className="rounded-[18px] data-[state=active]:bg-indigo-600 data-[state=active]:text-gray-900 font-bold text-sm transition-all"
                      >
                        <tab.icon className="w-4 h-4 mr-2 hidden sm:inline" />
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  {/* Authorities Tab Content */}
                  <TabsContent value="issuers" className="space-y-10 mt-10">
                    
                    {/* Pending Queue */}
                    {pendingIssuersData?.results && pendingIssuersData.results.length > 0 && (
                      <div className="space-y-6">
                        <div className="flex items-center justify-between px-4">
                           <h3 className="text-[10px] font-black text-amber-400 uppercase tracking-[0.3em] flex items-center gap-3">
                              <AlertCircle className="w-4 h-4" />
                              Critical Approval Queue ({pendingIssuersData.results.length})
                           </h3>
                        </div>
                        <div className="space-y-4">
                          {pendingIssuersData.results.map((issuer: any) => (
                            <div key={issuer.id} className="group relative p-8 rounded-[40px] bg-gray-50 border border-gray-100 hover:border-amber-500/30 transition-all shadow-inner">
                              <div className="flex flex-col md:flex-row items-start justify-between gap-8">
                                <div className="space-y-4 flex-1">
                                  <div className="flex items-center gap-3">
                                    <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-400 border border-amber-500/20">
                                       <Building2 size={24} />
                                    </div>
                                    <div>
                                       <p className="text-xl font-bold text-gray-900 group-hover:text-amber-400 transition-colors">{issuer.name}</p>
                                       <p className="text-xs font-black text-gray-400 uppercase tracking-widest">{issuer.organization_type}</p>
                                    </div>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100">
                                       <Mail size={16} className="text-gray-400" />
                                       <span className="text-gray-600 font-medium truncate">{issuer.email}</span>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100">
                                       <Phone size={16} className="text-gray-400" />
                                       <span className="text-gray-600 font-medium">{issuer.phone || 'N/A'}</span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex gap-3 flex-shrink-0 w-full md:w-auto">
                                  <Button
                                    className="flex-1 md:flex-none h-14 px-8 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-gray-900 font-bold transition-all shadow-lg shadow-emerald-600/20"
                                    onClick={() => {
                                      setSelectedIssuer(issuer);
                                      setApprovalDialogOpen(true);
                                    }}
                                  >
                                    <CheckCircle className="w-5 h-5 mr-2" />
                                    Approve
                                  </Button>
                                  <Button
                                    variant="outline"
                                    className="flex-1 md:flex-none h-14 px-8 rounded-2xl border-gray-100 bg-gray-50 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 text-gray-900 font-bold backdrop-blur-xl transition-all"
                                    onClick={() => {
                                      setSelectedIssuer(issuer);
                                      setRevocationDialogOpen(true);
                                    }}
                                  >
                                    <XCircle className="w-5 h-5 mr-2" />
                                    Reject
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Active Registry Feed */}
                    <div className="space-y-6">
                       <div className="flex items-center justify-between px-4">
                          <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] flex items-center gap-3">
                             <CheckCircle className="w-4 h-4" />
                             Active Authority Registry
                          </h3>
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         {approvedIssuersData?.results?.slice(0, 6).map((issuer: any) => (
                           <div key={issuer.id} className="p-6 rounded-[32px] bg-gray-50 border border-gray-100 hover:border-indigo-500/30 transition-all flex items-center justify-between group shadow-inner">
                             <div className="flex items-center gap-4">
                                <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 group-hover:scale-110 transition-transform">
                                   <Building2 size={24} />
                                </div>
                                <div>
                                   <p className="font-bold text-gray-900 leading-tight">{issuer.name}</p>
                                   <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Authorized</p>
                                </div>
                             </div>
                             <Button
                               size="sm"
                               variant="ghost"
                               className="h-10 w-10 p-0 rounded-xl text-slate-600 hover:text-rose-400 hover:bg-rose-500/10"
                               onClick={() => {
                                 setSelectedIssuer(issuer);
                                 setRevocationDialogOpen(true);
                               }}
                             >
                               <Lock size={18} />
                             </Button>
                           </div>
                         ))}
                       </div>
                       <Button 
                         variant="ghost" 
                         onClick={() => navigate('/admin/organizations')}
                         className="w-full h-14 rounded-[24px] border border-dashed border-gray-200 text-gray-400 hover:text-indigo-400 hover:border-indigo-500/30 hover:bg-indigo-500/5 font-bold"
                       >
                         View Full Authority Registry <ArrowRight className="w-4 h-4 ml-2" />
                       </Button>
                    </div>
                  </TabsContent>

                  {/* Assets Tab Content */}
                  <TabsContent value="credentials" className="space-y-8 mt-10">
                    <div className="relative group">
                      <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                      <Input
                        placeholder="Scan cryptographic registry for assets..."
                        value={credentialSearch}
                        onChange={(e) => setCredentialSearch(e.target.value)}
                        className="h-16 pl-16 rounded-[24px] bg-gray-50 border-gray-100 focus:ring-indigo-500/20 text-gray-900 font-medium"
                      />
                    </div>
                    <div className="space-y-4">
                      {credentialsData?.results?.slice(0, 8).map((cred: any) => (
                        <div key={cred.id} className="p-6 rounded-[32px] bg-gray-50 border border-gray-100 hover:border-violet-500/30 transition-all flex flex-col md:flex-row items-center justify-between gap-6 group shadow-inner">
                          <div className="flex items-center gap-6 w-full">
                             <div className="h-14 w-14 rounded-2xl bg-violet-500/10 flex items-center justify-center text-violet-400 border border-violet-500/20">
                                <FileText size={24} />
                             </div>
                             <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3">
                                   <p className="font-bold text-gray-900 truncate">{cred.credential_uuid?.substring(0, 16)}...</p>
                                   <Badge variant="outline" className={cn(
                                     "text-[9px] font-black uppercase tracking-tighter px-2 py-0.5",
                                     cred.status === 'active' ? "border-emerald-500/30 text-emerald-400" : "border-rose-500/30 text-rose-400"
                                   )}>
                                     {cred.status}
                                   </Badge>
                                </div>
                                <p className="text-xs text-gray-400 font-medium mt-1">
                                   <span className="text-gray-500">Issuer:</span> {cred.issuer_name} | <span className="text-gray-500">Holder:</span> {cred.holder_name}
                                </p>
                             </div>
                          </div>
                          <div className="flex items-center gap-4 text-[10px] font-black text-slate-600 uppercase tracking-widest flex-shrink-0">
                             <History className="w-3.5 h-3.5" />
                             {new Date(cred.issued_at).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  {/* Verifications Tab Content */}
                  <TabsContent value="verifications" className="space-y-8 mt-10">
                    <div className="relative group">
                      <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                      <Input
                        placeholder="Trace forensic verification handshakes..."
                        value={verificationSearch}
                        onChange={(e) => setVerificationSearch(e.target.value)}
                        className="h-16 pl-16 rounded-[24px] bg-gray-50 border-gray-100 focus:ring-indigo-500/20 text-gray-900 font-medium"
                      />
                    </div>
                    <div className="space-y-4">
                      {verificationsData?.results?.slice(0, 8).map((log: any) => (
                        <div key={log.id} className="p-6 rounded-[32px] bg-gray-50 border border-gray-100 hover:border-emerald-500/30 transition-all flex flex-col md:flex-row items-center justify-between gap-6 group shadow-inner">
                          <div className="flex items-center gap-6 w-full">
                             <div className={cn(
                               "h-14 w-14 rounded-2xl flex items-center justify-center border",
                               log.verification_result === 'valid' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                             )}>
                                <ShieldCheck size={24} />
                             </div>
                             <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3">
                                   <p className="font-bold text-gray-900">{log.verifier_name}</p>
                                   <Badge variant="outline" className={cn(
                                     "text-[9px] font-black uppercase tracking-tighter px-2 py-0.5",
                                     log.verification_result === 'valid' ? "border-emerald-500/30 text-emerald-400" : "border-rose-500/30 text-rose-400"
                                   )}>
                                     {log.verification_result}
                                   </Badge>
                                </div>
                                <p className="text-xs text-gray-400 font-medium mt-1">
                                   <span className="text-gray-500">Credential Trace:</span> {log.credential_id?.substring(0, 24)}...
                                </p>
                             </div>
                          </div>
                          <div className="flex items-center gap-4 text-[10px] font-black text-slate-600 uppercase tracking-widest flex-shrink-0">
                             <Clock className="w-3.5 h-3.5" />
                             {new Date(log.verified_at).toLocaleString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  {/* Users Tab Content */}
                  <TabsContent value="users" className="space-y-8 mt-10">
                    <div className="relative group">
                      <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                      <Input
                        placeholder="Search global identity index..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        className="h-16 pl-16 rounded-[24px] bg-gray-50 border-gray-100 focus:ring-indigo-500/20 text-gray-900 font-medium"
                      />
                    </div>
                    <div className="space-y-4">
                      {usersData?.results?.slice(0, 8).map((user: any) => (
                        <div key={user.id} className="p-6 rounded-[32px] bg-gray-50 border border-gray-100 hover:border-indigo-500/30 transition-all flex flex-col md:flex-row items-center justify-between gap-6 group shadow-inner">
                          <div className="flex items-center gap-6 w-full">
                             <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                                <Users size={24} />
                             </div>
                             <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3">
                                   <p className="font-bold text-gray-900">{user.username}</p>
                                   <Badge variant="outline" className={cn(
                                     "text-[9px] font-black uppercase tracking-tighter px-2 py-0.5",
                                     user.is_active ? "border-emerald-500/30 text-emerald-400" : "border-rose-500/30 text-rose-400"
                                   )}>
                                     {user.is_active ? 'Active' : 'Suspended'}
                                   </Badge>
                                </div>
                                <p className="text-xs text-gray-400 font-medium mt-1">
                                   <span className="text-gray-500">Email:</span> {user.email} | <span className="text-gray-500">Role:</span> {user.role}
                                </p>
                             </div>
                          </div>
                          <div className="flex items-center gap-3 ml-4">
                            {user.is_active ? (
                              <Button
                                variant="outline"
                                className="h-12 w-12 p-0 rounded-2xl border-gray-100 bg-gray-50 hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 text-gray-400 transition-all"
                                onClick={() => {
                                  setSelectedUser(user);
                                  setSuspensionDialogOpen(true);
                                }}
                              >
                                <Lock size={18} />
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                className="h-12 w-12 p-0 rounded-2xl border-gray-100 bg-gray-50 hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/30 text-gray-400 transition-all"
                                onClick={() => handleReactivateUser(user.id)}
                              >
                                <Unlock size={18} />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* Quick Action Hub */}
            <div className="space-y-6">
              <div className="flex items-center justify-between px-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                  <Zap className="w-6 h-6 text-indigo-400" />
                  Management HUD
                </h2>
                <p className="text-sm text-gray-400 font-medium uppercase tracking-widest">Core Command Hub</p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  { label: 'Review Organizations', desc: `${pendingIssuersData?.results?.length || 0} applications pending`, icon: Building2, path: '/admin/organizations', color: 'indigo' },
                  { label: 'Platform Users', desc: 'Manage access control', icon: Users, path: '/admin/users', color: 'emerald' },
                  { label: 'Forensic Audit', desc: 'Trace system activities', icon: History, path: '/admin/audit', color: 'violet' },
                  { label: 'Registry Reports', desc: 'Ecosystem-wide analytics', icon: BarChart3, path: '/admin/reports', color: 'amber' },
                ].map((action, i) => (
                  <button
                    key={i}
                    onClick={() => navigate(action.path)}
                    className="group relative bg-white/80 border border-gray-100 rounded-[40px] p-8 text-left hover:bg-gray-50 transition-all hover:scale-[1.02] active:scale-95 shadow-xl backdrop-blur-md overflow-hidden"
                  >
                    <div className={cn(
                      "absolute top-0 right-0 p-12 opacity-5 pointer-events-none translate-x-4 translate-y-[-4px]",
                      action.color === 'indigo' && "text-indigo-400",
                      action.color === 'emerald' && "text-emerald-400",
                      action.color === 'violet' && "text-violet-400",
                      action.color === 'amber' && "text-amber-400"
                    )}>
                      <action.icon size={120} />
                    </div>
                    <div className="relative z-10 flex items-center gap-6">
                      <div className={cn(
                        "h-16 w-16 rounded-[24px] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-6",
                        action.color === 'indigo' && "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
                        action.color === 'emerald' && "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                        action.color === 'violet' && "bg-violet-500/10 text-violet-400 border border-violet-500/20",
                        action.color === 'amber' && "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      )}>
                        <action.icon size={32} />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-lg leading-none mb-2">{action.label}</p>
                        <p className="text-sm text-gray-400 font-medium">{action.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Intelligence & Context */}
          <div className="lg:col-span-4 space-y-12">
            
            {/* System Intelligence Badge */}
            <div className="relative overflow-hidden rounded-[48px] bg-gradient-to-br from-indigo-600 to-indigo-800 p-10 text-gray-900 shadow-3xl group">
              <div className="absolute top-0 right-0 p-10 opacity-10 rotate-12 pointer-events-none group-hover:scale-110 transition-transform">
                <ShieldCheck size={180} />
              </div>
              <div className="relative z-10 space-y-8">
                <div className="h-16 w-16 rounded-[24px] bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
                   <Shield className="text-gray-900" size={32} />
                </div>
                <div className="space-y-4">
                  <h3 className="text-3xl font-bold tracking-tight">System Integrity</h3>
                  <p className="text-indigo-100 text-base font-medium leading-relaxed opacity-80">
                    The platform is operating under "Root Authority" protocol. All actions are cryptographically signed and immutable.
                  </p>
                </div>
                <div className="space-y-3 pt-4">
                  {['National Trust Anchor', 'End-to-End Encryption', 'Zero-Knowledge Proofs'].map((feature, i) => (
                    <div key={i} className="flex items-center gap-4 text-xs font-black uppercase tracking-widest bg-white/10 p-4 rounded-2xl border border-gray-200 backdrop-blur-lg">
                      <CheckCircle size={16} className="text-indigo-200" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* User Role Intelligence */}
            <Card className="bg-white border border-gray-100 rounded-[48px] overflow-hidden shadow-2xl backdrop-blur-3xl">
              <CardHeader className="p-10 border-b border-gray-100 bg-gray-50">
                <CardTitle className="text-xl font-bold text-gray-900 flex items-center gap-4">
                  <Users className="w-6 h-6 text-indigo-400" />
                  Identity Distribution
                </CardTitle>
              </CardHeader>
              <CardContent className="p-10 space-y-8">
                {[
                  { role: 'System Admins', count: stats?.users?.admins || 0, color: 'bg-rose-500', icon: LockKeyhole },
                  { role: 'Credential Issuers', count: stats?.users?.issuers || 0, color: 'bg-violet-500', icon: Briefcase },
                  { role: 'Verifiers', count: stats?.users?.verifiers || 0, color: 'bg-amber-500', icon: SearchCheck },
                  { role: 'Identity Holders', count: stats?.users?.holders || 0, color: 'bg-indigo-500', icon: UserCheck },
                ].map((item, i) => {
                  const total = stats?.users?.total || 1;
                  const percentage = ((item.count / total) * 100).toFixed(1);
                  return (
                    <div key={i} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                           <div className={cn("p-2 rounded-lg", item.color.replace('bg-', 'text-').replace('500', '400') + ' bg-gray-50')}>
                              <item.icon size={16} />
                           </div>
                           <span className="font-bold text-gray-900 text-sm">{item.role}</span>
                        </div>
                        <span className="text-xs font-black text-gray-400 uppercase tracking-widest">{item.count} NODES</span>
                      </div>
                      <div className="relative h-2 w-full bg-gray-50 rounded-full overflow-hidden border border-gray-100 shadow-inner">
                        <div
                          className={cn(item.color, "h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(255,255,255,0.1)]")}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Infrastructure Node Summary */}
            <Card className="bg-white border border-gray-100 rounded-[48px] overflow-hidden shadow-2xl backdrop-blur-3xl relative group">
               <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12 pointer-events-none">
                  <Server size={140} className="text-indigo-400" />
               </div>
               <CardContent className="p-10 space-y-8">
                  <div className="space-y-2">
                     <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Infrastructure Index</p>
                     <h4 className="text-2xl font-bold text-gray-900">Trust Framework</h4>
                  </div>
                  <div className="space-y-4">
                     {[
                       { label: 'Blockchain Status', val: 'Synchronized', icon: Network, color: 'emerald' },
                       { label: 'Database Health', val: '99.9% Uptime', icon: Database, color: 'indigo' },
                       { label: 'API Latency', val: '24ms Avg', icon: Activity, color: 'cyan' },
                     ].map((node, i) => (
                       <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-gray-100">
                          <div className="flex items-center gap-3">
                             <node.icon size={16} className={cn(
                               node.color === 'emerald' ? 'text-emerald-400' : 
                               node.color === 'indigo' ? 'text-indigo-400' : 'text-cyan-400'
                             )} />
                             <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{node.label}</span>
                          </div>
                          <span className="text-[10px] font-black text-gray-900">{node.val}</span>
                       </div>
                     ))}
                  </div>
               </CardContent>
            </Card>

          </div>
        </div>
      </div>

      {/* Modern Holographic Dialogs */}
      <Dialog open={approvalDialogOpen} onOpenChange={setApprovalDialogOpen}>
        <DialogContent className="max-w-md bg-white border border-gray-200 rounded-[40px] shadow-3xl backdrop-blur-3xl overflow-hidden p-0 font-poppins">
          <div className="bg-indigo-600 p-8 text-gray-900 relative">
             <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
                <CheckCircle size={80} />
             </div>
             <DialogHeader className="relative z-10">
                <DialogTitle className="text-2xl font-bold tracking-tight">Authority Approval</DialogTitle>
             </DialogHeader>
          </div>
          <div className="p-8 space-y-8">
            <div className="p-6 bg-gray-50 border border-gray-100 rounded-3xl space-y-1">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Organization Name</p>
              <p className="text-xl font-bold text-gray-900">{selectedIssuer?.name}</p>
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Compliance Notes</Label>
              <textarea
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                placeholder="Enter formal approval documentation..."
                className="w-full h-32 px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-900 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/30 transition-all outline-none resize-none"
              />
            </div>
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setApprovalDialogOpen(false)} className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold">Cancel</Button>
              <Button
                className="flex-1 h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-gray-900 font-bold shadow-lg shadow-emerald-600/20"
                onClick={handleApproveIssuer}
                disabled={approveIssuerMutation.isPending}
              >
                {approveIssuerMutation.isPending ? 'Processing...' : 'Approve Node'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={revocationDialogOpen} onOpenChange={setRevocationDialogOpen}>
        <DialogContent className="max-w-md bg-white border border-gray-200 rounded-[40px] shadow-3xl backdrop-blur-3xl overflow-hidden p-0 font-poppins">
          <div className="bg-rose-600 p-8 text-gray-900 relative">
             <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
                <XCircle size={80} />
             </div>
             <DialogHeader className="relative z-10">
                <DialogTitle className="text-2xl font-bold tracking-tight">Authority Revocation</DialogTitle>
             </DialogHeader>
          </div>
          <div className="p-8 space-y-8">
            <div className="p-6 bg-gray-50 border border-gray-100 rounded-3xl space-y-1">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Organization Name</p>
              <p className="text-xl font-bold text-gray-900">{selectedIssuer?.name}</p>
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Revocation Protocol Reason</Label>
              <textarea
                value={revocationReason}
                onChange={(e) => setRevocationReason(e.target.value)}
                placeholder="Detail the compliance violation or reason..."
                className="w-full h-32 px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-900 font-medium focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500/30 transition-all outline-none resize-none"
              />
            </div>
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setRevocationDialogOpen(false)} className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold">Cancel</Button>
              <Button
                className="flex-1 h-14 rounded-2xl bg-rose-600 hover:bg-rose-500 text-gray-900 font-bold shadow-lg shadow-rose-600/20"
                onClick={handleRevokeIssuer}
                disabled={revokeIssuerMutation.isPending}
              >
                {revokeIssuerMutation.isPending ? 'Processing...' : 'Revoke Access'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={suspensionDialogOpen} onOpenChange={setSuspensionDialogOpen}>
        <DialogContent className="max-w-md bg-white border border-gray-200 rounded-[40px] shadow-3xl backdrop-blur-3xl overflow-hidden p-0 font-poppins">
          <div className="bg-amber-600 p-8 text-gray-900 relative">
             <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
                <Lock size={80} />
             </div>
             <DialogHeader className="relative z-10">
                <DialogTitle className="text-2xl font-bold tracking-tight">Access Suspension</DialogTitle>
             </DialogHeader>
          </div>
          <div className="p-8 space-y-8">
            <div className="p-6 bg-gray-50 border border-gray-100 rounded-3xl space-y-1">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Target User Identity</p>
              <p className="text-xl font-bold text-gray-900">{selectedUser?.username}</p>
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Suspension Protocol Reason</Label>
              <textarea
                value={suspensionReason}
                onChange={(e) => setSuspensionReason(e.target.value)}
                placeholder="Describe the security concern or reason..."
                className="w-full h-32 px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-gray-900 font-medium focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500/30 transition-all outline-none resize-none"
              />
            </div>
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setSuspensionDialogOpen(false)} className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold">Cancel</Button>
              <Button
                className="flex-1 h-14 rounded-2xl bg-amber-600 hover:bg-amber-500 text-gray-900 font-bold shadow-lg shadow-amber-600/20"
                onClick={handleSuspendUser}
                disabled={suspendUserMutation.isPending}
              >
                {suspendUserMutation.isPending ? 'Processing...' : 'Suspend Access'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
