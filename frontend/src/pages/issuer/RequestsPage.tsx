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
  Calendar
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { FulfillRequestModal } from '@/modules/issuer/features/requests/components/FulfillRequestModal';
import { cn } from '@/shared/utils/cn';

const statusFilters = [
  { id: 'all', label: 'All Assets', icon: Inbox, color: 'indigo' },
  { id: 'pending', label: 'Pending', icon: Clock, color: 'amber' },
  { id: 'approved', label: 'Approved', icon: CheckCircle, color: 'emerald' },
  { id: 'issued', label: 'Issued', icon: Zap, color: 'cyan' },
  { id: 'rejected', label: 'Rejected', icon: XCircle, color: 'rose' },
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
      r.id.toLowerCase().includes(search.toLowerCase()) || 
      r.holder_name?.toLowerCase().includes(search.toLowerCase()) ||
      r.credential_type_name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filter === 'all' || r.status === filter;
    return matchSearch && matchStatus;
  }) || [];

  const handleReject = async () => {
    if (!rejectReason.trim()) return toast.error('Provide a reason');
    setProcessing(true);
    try { 
      await rejectRequest(selected.id, rejectReason); 
      toast.success('Request Rejected'); 
      setViewOpen(false); 
      setRejectReason(''); 
    }
    catch { toast.error('Rejection failed'); }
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
    <div className="flex items-center justify-center py-32 min-h-[70vh]">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Cpu className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Accessing Request Stream...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Forensic HUD Header */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Inbox size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16">
              <div className="space-y-8 max-w-3xl">
                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                    <UserCheck className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Verification Node Active</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">Secure Handshake</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
                    Verification <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-300 to-purple-400">Queue.</span>
                  </h1>
                  <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                    Review and authorize credential requests from holders. 
                    Every approval triggers a secure cryptographic issuance event.
                  </p>
                </div>
              </div>

              {/* Status HUD Filters */}
              <div className="flex-shrink-0 grid grid-cols-2 md:grid-cols-3 xl:flex xl:flex-row items-center gap-4">
                {statusFilters.map(({ id, label, icon: Icon, color }) => {
                  const count = requests?.filter((r: any) => id === 'all' || r.status === id).length || 0;
                  const isActive = filter === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setFilter(id)}
                      className={cn(
                        "relative flex flex-col items-center gap-3 p-6 rounded-[32px] border transition-all duration-300 group min-w-[140px]",
                        isActive 
                          ? "bg-indigo-600 border-indigo-500 shadow-2xl shadow-indigo-600/20" 
                          : "bg-slate-800/30 border-white/5 hover:bg-slate-800/50 backdrop-blur-xl"
                      )}
                    >
                      <Icon className={cn(
                        "w-6 h-6 transition-transform group-hover:scale-110",
                        isActive ? "text-white" : cn(
                          color === 'indigo' && "text-indigo-400",
                          color === 'amber' && "text-amber-400",
                          color === 'emerald' && "text-emerald-400",
                          color === 'cyan' && "text-cyan-400",
                          color === 'rose' && "text-rose-400"
                        )
                      )} />
                      <div className="text-center">
                        <p className={cn("text-[10px] font-black uppercase tracking-widest", isActive ? "text-indigo-100" : "text-slate-500")}>{label}</p>
                        <p className={cn("text-xl font-bold", isActive ? "text-white" : "text-slate-300")}>{count}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-12">
        {/* Search HUD */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 bg-slate-900/50 border border-white/5 p-6 rounded-[32px] backdrop-blur-xl">
           <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <Input 
                placeholder="Search request stream by holder or type..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-14 h-16 bg-slate-800/50 border-white/5 focus:border-indigo-500/50 rounded-2xl font-medium text-white transition-all shadow-inner" 
              />
           </div>
           <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                 <History className="w-4 h-4" />
                 Last Sync: Just Now
              </div>
           </div>
        </div>

        {/* Forensic Request List */}
        <div className="space-y-6">
          {!filtered.length ? (
            <div className="py-32 rounded-[64px] border-2 border-dashed border-white/5 bg-white/5 flex flex-col items-center justify-center text-center space-y-6">
              <div className="h-24 w-24 rounded-[32px] bg-slate-800 flex items-center justify-center text-slate-600 shadow-inner">
                <Inbox size={40} />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-white">Queue Empty</p>
                <p className="text-slate-500 font-medium max-w-xs mx-auto">No pending requests require your attention at this moment.</p>
              </div>
            </div>
          ) : (
            filtered.map((r: any) => {
              const config = getStatusConfig(r.status);
              const Icon = config.icon;
              return (
                <div 
                  key={r.id} 
                  className="group relative"
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative bg-slate-900/80 border border-white/5 rounded-[40px] p-8 backdrop-blur-xl shadow-2xl transition-all group-hover:translate-x-1">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                      <div className="flex items-start gap-6 flex-1">
                        <div className={cn("h-16 w-16 rounded-[24px] flex items-center justify-center border transition-all shadow-lg", config.bg, config.border)}>
                          <Icon className={cn("w-8 h-8", config.color)} />
                        </div>
                        <div className="space-y-2">
                           <div className="flex items-center gap-3">
                              <h3 className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors">{r.credential_type_name || 'Credential Request'}</h3>
                              <Badge className={cn("font-black text-[9px] tracking-tighter border px-2 py-0.5", config.bg, config.color, config.border)}>
                                 {r.status.toUpperCase()}
                              </Badge>
                           </div>
                           <p className="text-slate-400 font-medium flex items-center gap-2">
                              <Fingerprint className="w-4 h-4 text-slate-600" />
                              Holder: <span className="text-slate-200">{r.holder_name || 'Anonymous Identity'}</span>
                           </p>
                           <div className="flex items-center gap-6 pt-2">
                              <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                 <Calendar className="w-3.5 h-3.5" />
                                 {new Date(r.created_at).toLocaleDateString()}
                              </div>
                              <div className="flex items-center gap-2 text-[10px] font-black text-indigo-500/60 uppercase tracking-widest">
                                 <Lock className="w-3.5 h-3.5" />
                                 Request ID: {r.id.slice(0, 8)}...
                              </div>
                           </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Button 
                          variant="ghost" 
                          onClick={() => { setSelected(r); setViewOpen(true); }} 
                          className="h-14 px-6 rounded-2xl font-bold text-slate-400 hover:bg-white/5 hover:text-white transition-all"
                        >
                          <FileSearch className="w-5 h-5 mr-2" />
                          Inspect
                        </Button>
                        {r.status === 'pending' && (
                          <div className="flex gap-3">
                            <Button 
                              onClick={() => { setSelected(r); setFulfillOpen(true); }} 
                              className="h-14 px-8 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-xl shadow-emerald-600/20 transition-all active:scale-95"
                            >
                              <CheckCircle className="w-5 h-5 mr-2" />
                              Approve
                            </Button>
                            <Button 
                              variant="destructive" 
                              onClick={() => { setSelected(r); setViewOpen(true); setRejectReason(''); }} 
                              className="h-14 px-8 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold shadow-xl shadow-rose-600/20 transition-all active:scale-95"
                            >
                              <XCircle className="w-5 h-5 mr-2" />
                              Reject
                            </Button>
                          </div>
                        )}
                        {r.status !== 'pending' && (
                           <div className="h-14 w-14 rounded-2xl bg-white/5 flex items-center justify-center text-slate-600">
                              <ChevronRight size={24} />
                           </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Forensic Review HUD */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-4xl bg-slate-900 border border-white/10 rounded-[48px] p-0 overflow-hidden shadow-3xl backdrop-blur-3xl text-white font-poppins">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[500px]">
             <div className="lg:col-span-4 bg-gradient-to-br from-indigo-900 to-slate-950 p-10 space-y-8 border-r border-white/5 relative">
                <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                   <ShieldCheck size={200} />
                </div>
                <div className="p-3 bg-white/10 w-fit rounded-2xl backdrop-blur-md">
                   <FileSearch className="w-8 h-8 text-indigo-300" />
                </div>
                <div className="space-y-4 relative z-10">
                   <h2 className="text-3xl font-bold tracking-tight">Request Review</h2>
                   <p className="text-indigo-200/60 leading-relaxed font-medium">
                      Perform a forensic analysis of the holder's claims before authorizing issuance.
                   </p>
                </div>
                {selected && (
                   <div className="space-y-4 pt-10 relative z-10">
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                         <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1">Status Intelligence</p>
                         <p className="text-lg font-bold flex items-center gap-2">
                            <span className={cn("h-2 w-2 rounded-full", getStatusConfig(selected.status).color.replace('text-', 'bg-'))} />
                            {getStatusConfig(selected.status).label}
                         </p>
                      </div>
                   </div>
                )}
             </div>

             <div className="lg:col-span-8 p-10 overflow-y-auto custom-scrollbar space-y-10 bg-slate-950">
                {selected && (
                   <div className="space-y-10">
                      {/* Identity Panel */}
                      <div className="space-y-6">
                         <div className="flex items-center justify-between">
                            <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em]">Cryptographic Identity Claims</h3>
                            <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-black text-[9px]">VERIFIED</Badge>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {selected.identity_claims && Object.entries(selected.identity_claims).map(([key, value]: [string, any]) => (
                               <div key={key} className="p-5 bg-slate-900 border border-white/5 rounded-2xl group hover:border-indigo-500/30 transition-colors shadow-inner">
                                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-1">{key}</span>
                                  <p className="font-bold text-slate-200 break-words">{String(value)}</p>
                               </div>
                            ))}
                            {!selected.identity_claims && <p className="text-slate-600 italic text-sm">No identity claims provided.</p>}
                         </div>
                      </div>

                      {/* Additional Context */}
                      {selected.additional_claims && Object.keys(selected.additional_claims).length > 0 && (
                         <div className="space-y-6">
                            <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em]">Contextual Data</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               {Object.entries(selected.additional_claims).map(([key, value]: [string, any]) => (
                                  <div key={key} className="p-5 bg-slate-900 border border-white/5 rounded-2xl shadow-inner">
                                     <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block mb-1">{key}</span>
                                     <p className="font-bold text-slate-200 break-words">{String(value)}</p>
                                  </div>
                               ))}
                            </div>
                         </div>
                      )}

                      {/* Rejection Decision Box */}
                      {selected.status === 'pending' && (
                         <div className="space-y-4 p-8 bg-slate-900/50 rounded-[32px] border border-white/5 shadow-inner">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Rejection Rationale</label>
                            <Input 
                               placeholder="Specify the reason for rejecting this cryptographic request..." 
                               value={rejectReason} 
                               onChange={(e) => setRejectReason(e.target.value)} 
                               className="h-16 bg-slate-950 border-white/10 focus:border-rose-500/50 rounded-2xl text-white px-6 text-lg"
                            />
                         </div>
                      )}

                      {/* Archived Rejection Reason */}
                      {selected.status === 'rejected' && selected.rejection_reason && (
                         <div className="p-8 bg-rose-500/5 border border-rose-500/20 rounded-[32px]">
                            <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-3">Recorded Rejection Reason</p>
                            <p className="text-lg font-medium text-slate-200 italic">"{selected.rejection_reason}"</p>
                         </div>
                      )}
                   </div>
                )}

                <div className="flex items-center justify-end gap-5 pt-10 border-t border-white/5">
                   <Button variant="ghost" onClick={() => setViewOpen(false)} className="h-14 px-8 rounded-2xl font-bold text-slate-500 hover:text-white">Close Window</Button>
                   {selected?.status === 'pending' && (
                      <div className="flex gap-4">
                         <Button 
                            onClick={handleApprove} 
                            className="h-16 px-10 rounded-[24px] bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-2xl shadow-emerald-600/30 transition-all"
                         >
                            <CheckCircle className="w-5 h-5 mr-3" />
                            Approve
                         </Button>
                         <Button 
                            variant="destructive" 
                            onClick={handleReject} 
                            disabled={processing}
                            className="h-16 px-10 rounded-[24px] bg-rose-600 hover:bg-rose-500 text-white font-bold shadow-2xl shadow-rose-600/30 transition-all"
                         >
                            {processing ? <RefreshCw className="w-5 h-5 animate-spin" /> : (
                               <>
                                  <XCircle className="w-5 h-5 mr-3" />
                                  Reject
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

      {/* Fulfill Modal Integration */}
      <FulfillRequestModal 
        isOpen={fulfillOpen} 
        onClose={() => setFulfillOpen(false)} 
        request={selected} 
        onSuccess={() => setFulfillOpen(false)} 
      />
    </div>
  );
}
