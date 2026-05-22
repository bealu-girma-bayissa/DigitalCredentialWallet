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
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Layers className="w-8 h-8 text-[#D4A953] animate-pulse" />
          </div>
        </div>
        <p className="text-[#7A8580] font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Accessing Issuance Pipeline...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F5F0] pb-20 space-y-8 font-poppins text-[#1A2820]">
      
      {/* Issuance Pipeline Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-[#D4A953]/10 via-[#D4A953]/5 to-[#D4A953]/10 rounded-[40px] blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative overflow-hidden rounded-b-[40px] bg-white border-b border-[#E2DDD4] pt-12 pb-16 px-8 lg:px-12 shadow-md">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none rotate-12">
             <Inbox size={240} className="text-[#D4A953]" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
              <div className="space-y-6 max-w-3xl flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                    <Terminal className="w-3.5 h-3.5 text-[#D4A953]" />
                    <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Issuance Node Active</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-[9px] font-black text-emerald-600 uppercase tracking-wider">Protocol Sync OK</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h1 className="text-3xl lg:text-4xl font-bold text-[#1A2820] tracking-tight">
                    Issuance <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4A953] via-[#F7F5F0] to-[#D4A953]">Pipeline.</span>
                  </h1>
                  <p className="text-[#7A8580] text-sm lg:text-base font-medium leading-relaxed max-w-xl">
                    Asynchronous verification stream for inbound credential claims. 
                    Perform forensic analysis and authorize cryptographic signatures for valid participants.
                  </p>
                </div>
              </div>

              {/* Holographic Signal Filters */}
              <div className="flex-shrink-0 grid grid-cols-2 md:grid-cols-3 xl:flex xl:flex-row items-center gap-4">
                {statusFilters.map(({ id, label, icon: Icon, color }) => {
                  const count = requests?.filter((r: any) => id === 'all' || r.status === id).length || 0;
                  const isActive = filter === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setFilter(id)}
                      className={cn(
                        "relative flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all duration-300 group min-w-[130px] overflow-hidden bg-[#FAFAF7] border-[#E2DDD4]",
                        isActive 
                          ? "bg-[#D4A953] border-[#D4A953] shadow-md scale-[1.02]" 
                          : "hover:border-[#E2DDD4] hover:bg-[#F5F0E8]"
                      )}
                    >
                      <Icon className={cn(
                        "w-5 h-5 transition-transform group-hover:scale-110",
                        isActive ? "text-[#1A2820]" : cn(
                          color === 'indigo' && "text-[#D4A953]",
                          color === 'amber' && "text-amber-500",
                          color === 'emerald' && "text-emerald-500",
                          color === 'cyan' && "text-cyan-500",
                          color === 'rose' && "text-rose-500"
                        )
                      )} />
                      <div className="text-center space-y-0.5">
                        <p className={cn("text-[8px] font-black uppercase tracking-wider", isActive ? "text-[#D4A953]/80" : "text-[#7A8580]")}>{label}</p>
                        <p className={cn("text-xl font-bold tracking-tight", isActive ? "text-[#1A2820]" : "text-[#4A5351]")}>{count}</p>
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
        
        {/* Signal Search HUD */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white border border-[#E2DDD4] p-5 rounded-2xl shadow-sm">
           <div className="relative flex-1 w-full max-w-xl group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-[#D4A953] transition-colors w-4 h-4" />
              <Input 
                placeholder="Search signal stream by holder, type, or node ID..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-11 h-11 bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 rounded-xl text-sm font-semibold text-[#1A2820] transition-all shadow-inner placeholder:text-[#7A8580]" 
              />
           </div>
           <div className="flex items-center gap-6 px-2">
              <div className="text-right">
                 <p className="text-[8px] font-black text-[#7A8580] uppercase tracking-widest">Active Resolution</p>
                 <p className="text-xs font-bold text-gray-950">{filtered.length} SIGS</p>
              </div>
              <div className="h-6 w-px bg-gray-200" />
              <Button variant="ghost" className="h-9 w-9 rounded-lg p-0 hover:bg-[#FAFAF7] text-[#7A8580] hover:text-[#1A2820] transition-all">
                 <RefreshCw size={16} className="animate-spin-slow" />
              </Button>
           </div>
        </div>

        {/* Forensic Request Ledger */}
        <div className="space-y-4">
          {!filtered.length ? (
            <div className="py-20 rounded-2xl border-2 border-dashed border-[#E2DDD4] bg-white flex flex-col items-center justify-center text-center space-y-4">
              <div className="h-16 w-16 rounded-xl bg-[#FAFAF7] border border-[#E2DDD4] flex items-center justify-center text-[#4A5351] shadow-inner">
                 <Inbox size={28} />
              </div>
              <div className="space-y-1">
                <p className="text-lg font-bold text-[#1A2820] tracking-tight">Signal Silent</p>
                <p className="text-[#7A8580] text-xs font-medium max-w-xs mx-auto leading-relaxed">No pending requests detected in this sequence.</p>
              </div>
              <Button 
                variant="outline" 
                className="h-10 px-6 rounded-xl border-[#E2DDD4] bg-[#FAFAF7] hover:bg-[#F5F0E8] text-[#1A2820] font-bold text-xs"
                onClick={() => { setSearch(''); setFilter('all'); }}
              >
                Clear HUD Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filtered.map((r: any) => {
                const config = getStatusConfig(r.status);
                const Icon = config.icon;
                return (
                  <div key={r.id} className="relative group bg-white border border-[#E2DDD4] rounded-2xl p-6 shadow-sm hover:border-[#D4A953]/20 hover:bg-slate-50/20 transition-all">
                    <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center border transition-all shadow-sm relative overflow-hidden", config.bg, config.border)}>
                           <Icon className={cn("w-6 h-6 relative z-10", config.color)} />
                        </div>
                        <div className="space-y-2 flex-1 min-w-0">
                           <div className="flex flex-wrap items-center gap-3">
                              <h3 className="text-lg font-bold text-[#1A2820] group-hover:text-[#D4A953] transition-colors tracking-tight">{r.credential_type_name || 'Protocol Unit'}</h3>
                              <Badge className={cn("font-black text-[9px] tracking-wider border-0 px-3 py-0.5 rounded-full shadow-sm", config.bg, config.color)}>
                                 {r.status.toUpperCase()}
                              </Badge>
                           </div>
                           <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#7A8580]">
                              <p className="flex items-center gap-1.5">
                                 <UserCheck className="w-4 h-4 text-[#D4A953]" />
                                 Holder: <span className="text-gray-950 font-bold">{r.holder_name || 'Identity Node'}</span>
                              </p>
                              <div className="flex items-center gap-1.5 bg-[#FAFAF7] px-2.5 py-1 rounded-lg border border-[#E2DDD4] text-[10px]">
                                 <Lock className="w-3.5 h-3.5 text-[#7A8580]" />
                                 ID: <span className="text-[#7A8580] font-mono">{r.id?.slice(0, 12) || 'N/A'}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                 <Calendar className="w-3.5 h-3.5 text-[#7A8580]" />
                                 {new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                              </div>
                           </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 border-t xl:border-t-0 pt-4 xl:pt-0 border-[#E2DDD4]">
                        <Button 
                          variant="ghost" 
                          onClick={() => { setSelected(r); setViewOpen(true); }} 
                          className="h-10 px-4 rounded-xl font-bold text-[#7A8580] hover:bg-[#F5F0E8] hover:text-[#1A2820] transition-all text-xs group/btn"
                        >
                          <FileSearch className="w-4 h-4 mr-2 transition-transform group-hover/btn:scale-110" />
                          Inspect Node
                        </Button>
                        {r.status === 'pending' && (
                          <div className="flex gap-2">
                            <Button 
                              onClick={() => { setSelected(r); setFulfillOpen(true); }} 
                              className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-[#1A2820] font-bold shadow-md transition-all active:scale-95 text-xs"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Authorize
                            </Button>
                            <Button 
                              variant="destructive" 
                              onClick={() => { setSelected(r); setViewOpen(true); setRejectReason(''); }} 
                              className="h-10 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-[#1A2820] font-bold shadow-md transition-all active:scale-95 text-xs"
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              Deny
                            </Button>
                          </div>
                        )}
                        {r.status !== 'pending' && (
                           <div className="h-10 w-10 rounded-xl bg-[#FAFAF7] border border-[#E2DDD4] flex items-center justify-center text-[#4A5351] shadow-inner group-hover:text-[#D4A953] group-hover:border-[#D4A953]/20">
                              <ArrowRight size={16} />
                           </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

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
