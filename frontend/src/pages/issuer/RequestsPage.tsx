import { useState, useEffect } from 'react';
import { useRequests } from '@/modules/issuer/features/requests/requests.hook';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { EmptyState } from '@/shared/components/EmptyState';
import { 
  Search, 
  Inbox, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  Zap, 
  UserCheck, 
  AlertCircle,
  History,
  ShieldCheck,
  Cpu,
  ChevronRight,
  Filter,
  MoreVertical,
  ArrowRight,
  FileSearch,
  Lock,
  Sparkles,
  RefreshCw,
  Fingerprint,
  Calendar,
  Layers,
  ArrowUpRight,
  ShieldAlert,
  Terminal,
  Activity,
  Globe,
  Database
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { FulfillRequestModal } from '@/modules/issuer/features/requests/components/FulfillRequestModal';
import { cn } from '@/shared/utils/cn';

const statusFilters = [
  { id: 'all', label: 'All Signals', icon: Inbox, color: 'indigo' },
  { id: 'pending', label: 'In Review', icon: Clock, color: 'amber' },
  { id: 'approved', label: 'Authorized', icon: CheckCircle, color: 'emerald' },
  { id: 'issued', label: 'Synchronized', icon: Zap, color: 'cyan' },
  { id: 'rejected', label: 'Denied', icon: XCircle, color: 'rose' },
];

export function IssuerRequestsPage() {
  const { requests, isLoading, approveRequest, rejectRequest } = useRequests();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [viewOpen, setViewOpen] = useState(false);
  const [fulfillOpen, setFulfillOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState(false);

  const filtered = requests?.filter((r: any) => {
    const matchSearch = !search || 
      r.id?.toLowerCase().includes(search.toLowerCase()) || 
      r.holder_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.credential_type_name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filter === 'all' || r.status === filter;
    return matchSearch && matchStatus;
  }) || [];

  const handleReject = async () => {
    if (!rejectReason.trim()) return toast.error('Specify rejection protocol rationale');
    setProcessing(true);
    try { 
      await rejectRequest(selected.id, rejectReason); 
      toast.success('Request denied and logged'); 
      setViewOpen(false); 
      setRejectReason(''); 
    }
    catch { toast.error('Protocol denial failed'); }
    finally { setProcessing(false); }
  };

  const handleApprove = () => { setViewOpen(false); setFulfillOpen(true); };

  const getStatusConfig = (status: string) => {
    const configs: Record<string, any> = {
      pending: { icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Pending Review' },
      approved: { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'Approved' },
      issued: { icon: Zap, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', label: 'Issued' },
      rejected: { icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20', label: 'Rejected' },
    };
    return configs[status] || configs.pending;
  };

  if (isLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-gray-50">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Layers className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-gray-500 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Accessing Issuance Pipeline...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Issuance Pipeline Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-white border-b border-gray-200 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Inbox size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-16">
              <div className="space-y-8 max-w-3xl">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                    <Terminal className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Issuance Node Active</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Protocol Sync OK</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-8xl font-bold text-gray-900 tracking-tight leading-[1.1]">
                    Issuance <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-200 to-purple-400">Pipeline.</span>
                  </h1>
                  <p className="text-gray-500 text-xl lg:text-2xl font-medium leading-relaxed max-w-2xl">
                    Asynchronous verification stream for inbound credential claims. 
                    Perform forensic analysis and authorize cryptographic signatures for valid participants.
                  </p>
                </div>
              </div>

              {/* Holographic Signal Filters */}
              <div className="flex-shrink-0 grid grid-cols-2 md:grid-cols-3 xl:flex xl:flex-row items-center gap-5">
                {statusFilters.map(({ id, label, icon: Icon, color }) => {
                  const count = requests?.filter((r: any) => id === 'all' || r.status === id).length || 0;
                  const isActive = filter === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setFilter(id)}
                      className={cn(
                        "relative flex flex-col items-center gap-4 p-8 rounded-[40px] border transition-all duration-300 group min-w-[160px] overflow-hidden",
                        isActive 
                          ? "bg-indigo-600 border-indigo-500 shadow-2xl shadow-indigo-600/30 scale-[1.05]" 
                          : "bg-gray-50 border-gray-100 hover:border-gray-200 backdrop-blur-xl"
                      )}
                    >
                      <Icon className={cn(
                        "w-8 h-8 transition-transform group-hover:scale-110",
                        isActive ? "text-gray-900" : cn(
                          color === 'indigo' && "text-indigo-400",
                          color === 'amber' && "text-amber-400",
                          color === 'emerald' && "text-emerald-400",
                          color === 'cyan' && "text-cyan-400",
                          color === 'rose' && "text-rose-400"
                        )
                      )} />
                      <div className="text-center space-y-1">
                        <p className={cn("text-[9px] font-black uppercase tracking-[0.2em]", isActive ? "text-indigo-100" : "text-gray-400")}>{label}</p>
                        <p className={cn("text-3xl font-bold tracking-tighter", isActive ? "text-gray-900" : "text-gray-600")}>{count}</p>
                      </div>
                      {isActive && (
                         <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 animate-pulse" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-12">
        
        {/* Signal Search HUD */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 bg-white border border-gray-100 p-8 rounded-[48px] shadow-3xl backdrop-blur-3xl">
           <div className="relative flex-1 w-full max-w-2xl group">
              <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors w-6 h-6" />
              <Input 
                placeholder="Search signal stream by holder, type, or node ID..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-20 h-20 bg-gray-50 border-gray-100 focus:border-indigo-500/40 rounded-[32px] text-lg font-bold text-gray-900 transition-all shadow-inner placeholder:text-slate-700" 
              />
           </div>
           <div className="flex items-center gap-8 px-4">
              <div className="text-right">
                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Resolution</p>
                 <p className="text-sm font-bold text-gray-900">{filtered.length} SIGS</p>
              </div>
              <div className="h-10 w-px bg-gray-50" />
              <Button variant="ghost" className="h-14 w-14 rounded-2xl p-0 hover:bg-gray-50 text-gray-400 hover:text-gray-900 transition-all">
                 <RefreshCw size={24} className="animate-spin-slow" />
              </Button>
           </div>
        </div>

        {/* Forensic Request Ledger */}
        <div className="space-y-8">
          {!filtered.length ? (
            <div className="py-48 rounded-[64px] border-2 border-dashed border-gray-100 bg-white/80 flex flex-col items-center justify-center text-center space-y-8 backdrop-blur-xl">
              <div className="h-32 w-32 rounded-[48px] bg-gray-50 border border-gray-100 flex items-center justify-center text-slate-700 shadow-inner group overflow-hidden relative">
                 <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                 <Inbox size={56} className="relative z-10 transition-transform group-hover:scale-110" />
              </div>
              <div className="space-y-3">
                <p className="text-4xl font-bold text-gray-900 tracking-tight">Signal Silent</p>
                <p className="text-gray-400 text-lg font-medium max-w-sm mx-auto leading-relaxed">No pending requests detected in the current authority node synchronization.</p>
              </div>
              <Button 
                variant="outline" 
                className="h-14 px-10 rounded-2xl border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold"
                onClick={() => { setSearch(''); setFilter('all'); }}
              >
                Clear HUD Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {filtered.map((r: any) => {
                const config = getStatusConfig(r.status);
                const Icon = config.icon;
                return (
                  <div 
                    key={r.id} 
                    className="group relative"
                  >
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-[48px] opacity-0 group-hover:opacity-100 transition-opacity blur-sm" />
                    <div className="relative bg-white border border-gray-100 rounded-[48px] p-10 backdrop-blur-3xl shadow-3xl transition-all group-hover:bg-slate-800/80 group-hover:translate-x-1">
                      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
                        <div className="flex items-start gap-8 flex-1 min-w-0">
                          <div className={cn("h-20 w-20 rounded-[32px] flex items-center justify-center border-2 transition-all shadow-2xl relative overflow-hidden", config.bg, config.border)}>
                             <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-50" />
                             <Icon className={cn("w-10 h-10 relative z-10", config.color)} />
                          </div>
                          <div className="space-y-4 flex-1 min-w-0">
                             <div className="flex flex-wrap items-center gap-4">
                                <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 group-hover:text-indigo-300 transition-colors tracking-tight">{r.credential_type_name || 'Protocol Unit'}</h3>
                                <Badge className={cn("font-black text-[10px] tracking-[0.1em] border-0 px-4 py-1 rounded-full shadow-lg", config.bg, config.color)}>
                                   {r.status.toUpperCase()}
                                </Badge>
                             </div>
                             <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                                <p className="text-lg text-gray-500 font-medium flex items-center gap-3">
                                   <UserCheck className="w-5 h-5 text-indigo-400/60" />
                                   Holder: <span className="text-gray-900 font-bold">{r.holder_name || 'Identity Node'}</span>
                                </p>
                                <div className="flex items-center gap-3 text-sm font-bold text-gray-400 bg-gray-50 px-4 py-1.5 rounded-2xl border border-gray-100">
                                   <Lock className="w-4 h-4 text-slate-600" />
                                   ID: <span className="text-gray-600 font-mono">{r.id?.slice(0, 12) || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm font-bold text-gray-400">
                                   <Calendar className="w-4 h-4 text-slate-600" />
                                   {new Date(r.created_at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                                </div>
                             </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 border-t xl:border-t-0 pt-8 xl:pt-0 border-gray-100">
                          <Button 
                            variant="ghost" 
                            onClick={() => { setSelected(r); setViewOpen(true); }} 
                            className="h-16 px-8 rounded-2xl font-bold text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-all group/btn"
                          >
                            <FileSearch className="w-6 h-6 mr-3 transition-transform group-hover/btn:scale-110" />
                            Inspect Node
                          </Button>
                          {r.status === 'pending' && (
                            <div className="flex gap-4">
                              <Button 
                                onClick={() => { setSelected(r); setFulfillOpen(true); }} 
                                className="h-16 px-10 rounded-[24px] bg-emerald-600 hover:bg-emerald-500 text-gray-900 font-bold shadow-2xl shadow-emerald-600/30 transition-all hover:scale-[1.02] active:scale-95"
                              >
                                <CheckCircle className="w-6 h-6 mr-3" />
                                Authorize
                              </Button>
                              <Button 
                                variant="destructive" 
                                onClick={() => { setSelected(r); setViewOpen(true); setRejectReason(''); }} 
                                className="h-16 px-10 rounded-[24px] bg-rose-600 hover:bg-rose-500 text-gray-900 font-bold shadow-2xl shadow-rose-600/30 transition-all hover:scale-[1.02] active:scale-95"
                              >
                                <XCircle className="w-6 h-6 mr-3" />
                                Deny
                              </Button>
                            </div>
                          )}
                          {r.status !== 'pending' && (
                             <div className="h-16 w-16 rounded-[24px] bg-gray-50 border border-gray-100 flex items-center justify-center text-slate-700 transition-colors group-hover:text-indigo-400 group-hover:border-indigo-500/30 shadow-inner">
                                <ArrowRight size={28} />
                             </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Forensic Review HUD Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-5xl bg-white border border-gray-200 rounded-[56px] p-0 overflow-hidden shadow-3xl backdrop-blur-3xl text-gray-900 font-poppins">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
             {/* Left Context Panel */}
             <div className="lg:col-span-4 bg-gradient-to-br from-indigo-900/80 to-slate-950 p-12 space-y-10 border-r border-gray-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none translate-x-12 translate-y-[-24px]">
                   <ShieldAlert size={240} />
                </div>
                <div className="p-5 bg-white/10 w-fit rounded-3xl backdrop-blur-xl border border-gray-200 shadow-2xl relative z-10">
                   <FileSearch className="w-10 h-10 text-indigo-200" />
                </div>
                <div className="space-y-4 relative z-10">
                   <h2 className="text-4xl font-bold tracking-tight leading-tight">Forensic <br />Analysis.</h2>
                   <p className="text-indigo-100/60 leading-relaxed font-medium text-lg">
                      Validate identity claims and verify asset prerequisites before authorizing cryptographic issuance.
                   </p>
                </div>
                {selected && (
                   <div className="space-y-6 pt-12 relative z-10">
                      <div className="p-8 bg-gray-50 rounded-[32px] border border-gray-200 backdrop-blur-md shadow-inner space-y-4">
                         <div className="flex items-center justify-between">
                            <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Protocol State</p>
                            <div className={cn("h-2 w-2 rounded-full animate-pulse", getStatusConfig(selected?.status)?.color?.replace('text-', 'bg-'))} />
                         </div>
                         <p className="text-2xl font-bold flex items-center gap-3">
                            {getStatusConfig(selected.status).label}
                         </p>
                      </div>
                      <div className="flex items-center gap-4 px-4 text-xs font-bold text-indigo-300/50">
                         <Activity size={14} />
                         Telemetry Handshake Active
                      </div>
                   </div>
                )}
             </div>

             {/* Right Data Panel */}
             <div className="lg:col-span-8 p-12 overflow-y-auto custom-scrollbar space-y-12 bg-gray-50/50 backdrop-blur-xl">
                {selected && (
                   <div className="space-y-12">
                      {/* Claim Matrix */}
                      <div className="space-y-8">
                         <div className="flex items-center justify-between px-2">
                            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em]">Identity Claim Matrix</h3>
                            <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-black uppercase">
                               <ShieldCheck size={14} />
                               Verified Anchor
                            </div>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {selected.identity_claims && Object.entries(selected.identity_claims).map(([key, value]: [string, any]) => (
                               <div key={key} className="p-6 bg-white border border-gray-100 rounded-3xl group hover:border-indigo-500/30 transition-all shadow-inner relative overflow-hidden">
                                  <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-10 transition-opacity">
                                     <Fingerprint size={40} className="text-indigo-400" />
                                  </div>
                                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-2">{key?.replace('_', ' ') || 'N/A'}</span>
                                  <p className="text-lg font-bold text-slate-200 break-words leading-tight">{String(value)}</p>
                               </div>
                            ))}
                            {!selected.identity_claims && (
                               <div className="col-span-full py-10 text-center bg-white/80 rounded-3xl border border-dashed border-gray-100">
                                  <p className="text-slate-600 font-bold italic">No identity claims transmitted in this packet.</p>
                               </div>
                            )}
                         </div>
                      </div>

                      {/* Context Metadata */}
                      {selected.additional_claims && Object.keys(selected.additional_claims).length > 0 && (
                         <div className="space-y-8">
                            <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em]">Contextual Metadata</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                               {Object.entries(selected.additional_claims).map(([key, value]: [string, any]) => (
                                  <div key={key} className="p-6 bg-gray-50 border border-gray-100 rounded-3xl shadow-inner relative group/meta">
                                     <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-2">{key?.replace('_', ' ') || 'N/A'}</span>
                                     <p className="text-lg font-bold text-gray-600 break-words leading-tight">{String(value)}</p>
                                     <div className="absolute bottom-4 right-4 opacity-0 group-hover/meta:opacity-20 transition-opacity">
                                        <Database size={20} />
                                     </div>
                                  </div>
                               ))}
                            </div>
                         </div>
                      )}

                      {/* Decision Control HUD */}
                      {selected.status === 'pending' && (
                         <div className="space-y-6 p-10 bg-white border border-gray-200 rounded-[40px] shadow-3xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500/50 via-indigo-500/50 to-emerald-500/50" />
                            <div className="space-y-2">
                               <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Protocol Denial Rationale (Required for Rejection)</label>
                               <Input 
                                 placeholder="Detail why this cryptographic claim is being denied..." 
                                 value={rejectReason} 
                                 onChange={(e) => setRejectReason(e.target.value)} 
                                 className="h-20 bg-gray-50 border-gray-100 focus:border-rose-500/40 rounded-[28px] text-gray-900 px-8 text-xl font-medium shadow-inner transition-all placeholder:text-slate-800"
                               />
                            </div>
                         </div>
                      )}

                      {/* Historical Decision Record */}
                      {selected.status === 'rejected' && selected.rejection_reason && (
                         <div className="p-10 bg-rose-500/5 border border-rose-500/20 rounded-[40px] relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12">
                               <ShieldAlert size={100} className="text-rose-400" />
                            </div>
                            <p className="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em] mb-4">Recorded Denial Sequence</p>
                            <p className="text-2xl font-medium text-slate-200 italic leading-relaxed group-hover:text-gray-900 transition-colors">
                               "{selected.rejection_reason}"
                            </p>
                         </div>
                      )}
                   </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-12 border-t border-gray-100">
                   <Button 
                    variant="ghost" 
                    onClick={() => setViewOpen(false)} 
                    className="h-16 px-10 rounded-[24px] font-bold text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-all w-full sm:w-auto"
                   >
                     Abort Review
                   </Button>
                   {selected?.status === 'pending' && (
                      <div className="flex flex-col sm:flex-row gap-5 w-full sm:w-auto">
                         <Button 
                            onClick={handleApprove} 
                            className="h-20 px-12 rounded-[32px] bg-emerald-600 hover:bg-emerald-500 text-gray-900 font-bold text-xl shadow-2xl shadow-emerald-600/40 transition-all hover:scale-[1.02] active:scale-95 group/app"
                         >
                            <CheckCircle className="w-7 h-7 mr-4 transition-transform group-hover/app:scale-110" />
                            Authorize Issuance
                         </Button>
                         <Button 
                            variant="destructive" 
                            onClick={handleReject} 
                            disabled={processing}
                            className="h-20 px-12 rounded-[32px] bg-rose-600 hover:bg-rose-500 text-gray-900 font-bold text-xl shadow-2xl shadow-rose-600/40 transition-all hover:scale-[1.02] active:scale-95 group/rej"
                         >
                            {processing ? <RefreshCw className="w-7 h-7 animate-spin" /> : (
                               <>
                                  <XCircle className="w-7 h-7 mr-4 transition-transform group-hover/rej:scale-110" />
                                  Deny Request
                               </>
                            )}
                         </Button>
                      </div>
                   )}
                </div>
             </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Unified Fulfill Interface */}
      <FulfillRequestModal 
        isOpen={fulfillOpen} 
        onClose={() => setFulfillOpen(false)} 
        request={selected} 
        onSuccess={() => setFulfillOpen(false)} 
      />
    </div>
  );
}
