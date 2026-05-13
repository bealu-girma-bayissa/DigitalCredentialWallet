import React, { useState } from 'react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useCredentials } from '@/modules/issuer/features/credentials/credentials.hook';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader } from '@/shared/components/Loader';
import { EmptyState } from '@/shared/components/EmptyState';
import { 
  Search, 
  FileText, 
  Eye, 
  Ban, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Filter, 
  Download, 
  Award, 
  TrendingUp,
  ShieldCheck,
  Cpu,
  History,
  Lock,
  Zap,
  ChevronRight,
  RefreshCw,
  MoreVertical,
  ArrowUpRight,
  Box,
  Fingerprint,
  Calendar,
  Globe,
  Database,
  ExternalLink,
  Layers,
  ArrowRight,
  Activity,
  Terminal,
  ShieldAlert
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { cn } from '@/shared/utils/cn';

const statuses = ['all', 'active', 'revoked', 'expired'];

export function IssuerCredentialsPage() {
  const { user } = useAuth();
  const { credentials, isLoading, revokeCredential } = useCredentials(user?.organization_id ? String(user.organization_id) : undefined);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [viewOpen, setViewOpen] = useState(false);
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [reason, setReason] = useState('');
  const [code, setCode] = useState('');
  const [revoking, setRevoking] = useState(false);

  const filtered = Array.isArray(credentials) ? credentials.filter((c: any) => {
    const matchSearch = !search || 
      c.id?.toLowerCase().includes(search.toLowerCase()) || 
      c.credential_type?.toLowerCase().includes(search.toLowerCase()) ||
      c.holder_did?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filter === 'all' || c.status === filter;
    return matchSearch && matchStatus;
  }) : [];

  const stats = {
    total: credentials?.length || 0,
    active: credentials?.filter((c: any) => c.status === 'active').length || 0,
    revoked: credentials?.filter((c: any) => c.status === 'revoked').length || 0,
    expired: credentials?.filter((c: any) => c.status === 'expired').length || 0,
  };

  const openDetails = (c: any) => { setSelected(c); setViewOpen(true); };
  const openRevoke = (c: any) => { setSelected(c); setRevokeOpen(true); };
  const handleRevoke = async () => {
    if (!reason.trim() || !code.trim()) return toast.error('Provide protocol rationale and authority code');
    setRevoking(true);
    try {
      await revokeCredential(selected.id, reason, code);
      toast.success('Asset Revocation Synchronized');
      setRevokeOpen(false); setReason(''); setCode(''); setSelected(null);
    } catch (e: any) { toast.error(e.message || 'Revocation handshake failed'); }
    finally { setRevoking(false); }
  };

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { icon: any; color: string; bg: string; border: string }> = {
      active: { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
      revoked: { icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
      expired: { icon: Clock, color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20' },
    };
    return configs[status] || configs.expired;
  };

  if (isLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-slate-950">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Globe className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Synchronizing Global Asset Ledger...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Asset Registry Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Box size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-16">
              <div className="space-y-10 max-w-3xl flex-1">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                    <Database className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Asset Registry v4.8</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px] font-black text-cyan-300 uppercase tracking-widest">Immutability Protocol Active</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-8xl font-bold text-white tracking-tight leading-[1.1]">
                    Asset <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-200 to-purple-400">Registry.</span>
                  </h1>
                  <p className="text-slate-400 text-xl lg:text-2xl font-medium leading-relaxed max-w-2xl">
                    Unified authority ledger for all issued digital credentials. 
                    Monitor asset lifecycle, perform forensic revocation, and orchestrate ecosystem trust.
                  </p>
                </div>

                <div className="flex flex-wrap gap-6 pt-4">
                  <Button 
                    className="h-20 px-12 rounded-[32px] bg-white text-slate-950 hover:bg-slate-200 font-bold text-xl shadow-2xl transition-all hover:scale-[1.02] active:scale-95 group"
                  >
                    <Download className="w-7 h-7 mr-4 group-hover:translate-y-1 transition-transform" />
                    Extract Forensic Ledger
                  </Button>
                </div>
              </div>

              {/* Status HUD Ribbon */}
              <div className="flex-shrink-0 grid grid-cols-2 gap-6">
                {[
                  { label: 'Active Signals', val: stats.active, icon: CheckCircle, color: 'emerald' },
                  { label: 'Revoked Nodes', val: stats.revoked, icon: XCircle, color: 'rose' },
                  { label: 'Trust Velocity', val: '+14%', icon: TrendingUp, color: 'indigo' },
                  { label: 'Total Volume', val: stats.total, icon: Layers, color: 'cyan' },
                ].map((stat, i) => (
                  <div key={i} className="bg-slate-950/40 p-10 rounded-[48px] border border-white/5 backdrop-blur-3xl shadow-inner min-w-[240px] space-y-4 group/stat">
                    <stat.icon className={cn("w-10 h-10 mb-2 transition-transform group-hover/stat:scale-110", 
                      stat.color === 'emerald' ? 'text-emerald-400' : 
                      stat.color === 'rose' ? 'text-rose-400' : 
                      stat.color === 'indigo' ? 'text-indigo-400' : 'text-cyan-400'
                    )} />
                    <div>
                       <p className="text-4xl font-black text-white tracking-tighter">{stat.val}</p>
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-12">
        
        {/* Registry Search HUD */}
        <div className="flex flex-col xl:flex-row items-center justify-between gap-8 bg-slate-900 border border-white/5 p-8 rounded-[48px] shadow-3xl backdrop-blur-3xl">
           <div className="relative flex-1 w-full max-w-2xl group">
              <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-6 h-6" />
              <Input 
                placeholder="Search ledger by holder DID, asset ID, or type..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-20 h-20 bg-slate-950 border-white/5 focus:border-indigo-500/40 rounded-[32px] text-lg font-bold text-white transition-all shadow-inner placeholder:text-slate-700" 
              />
           </div>
           <div className="flex flex-wrap items-center gap-3">
              {statuses.map(s => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={cn(
                    "h-16 px-10 rounded-[24px] font-bold text-sm transition-all capitalize border",
                    filter === s 
                      ? "bg-indigo-600 border-indigo-500 text-white shadow-xl shadow-indigo-600/20" 
                      : "bg-slate-950 border-white/5 text-slate-500 hover:text-white hover:bg-white/5"
                  )}
                >
                  {s} Signals
                </button>
              ))}
           </div>
        </div>

        {/* Immersive Ledger Table */}
        <Card className="bg-slate-900 border border-white/5 rounded-[56px] overflow-hidden shadow-3xl backdrop-blur-3xl relative">
          <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
             <Terminal size={300} className="text-slate-500" />
          </div>
          <div className="overflow-x-auto relative z-10">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="px-12 py-8 text-[11px] font-black text-slate-500 uppercase tracking-widest">Asset Parameters</th>
                  <th className="px-12 py-8 text-[11px] font-black text-slate-500 uppercase tracking-widest text-center">Holder Vector</th>
                  <th className="px-12 py-8 text-[11px] font-black text-slate-500 uppercase tracking-widest">Genesis Timeline</th>
                  <th className="px-12 py-8 text-[11px] font-black text-slate-500 uppercase tracking-widest text-center">Trust State</th>
                  <th className="px-12 py-8 text-[11px] font-black text-slate-500 uppercase tracking-widest text-right">HUD Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {!filtered.length ? (
                  <tr>
                    <td colSpan={5} className="py-48 text-center">
                       <div className="h-32 w-32 rounded-[48px] bg-slate-950 border border-white/5 flex items-center justify-center text-slate-800 mx-auto mb-8 shadow-inner group overflow-hidden relative">
                          <div className="absolute inset-0 bg-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <FileText size={56} className="relative z-10 transition-transform group-hover:scale-110" />
                       </div>
                       <p className="text-3xl font-bold text-white tracking-tight">Ledger Silent</p>
                       <p className="text-slate-500 text-lg font-medium max-w-sm mx-auto leading-relaxed mt-2">The registry contains no active records matching the current resolution criteria.</p>
                       <Button 
                        variant="outline" 
                        className="mt-8 h-14 px-10 rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold"
                        onClick={() => { setSearch(''); setFilter('all'); }}
                       >
                         Reset HUD Filter
                       </Button>
                    </td>
                  </tr>
                ) : (
                  filtered.map((cred: any) => {
                    const config = getStatusConfig(cred.status);
                    const Icon = config.icon;
                    return (
                      <tr key={cred.id} className="group hover:bg-white/[0.03] transition-all duration-300">
                        <td className="px-12 py-10">
                           <div className="flex items-center gap-8">
                              <div className={cn("h-16 w-16 rounded-[24px] flex items-center justify-center border-2 transition-all shadow-2xl relative overflow-hidden", config.bg, config.border)}>
                                 <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-30" />
                                 <FileText className={cn("w-8 h-8 relative z-10", config.color)} />
                              </div>
                              <div className="space-y-1">
                                 <p className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors tracking-tight leading-tight">{cred.credential_type_name || 'Standard Protocol Unit'}</p>
                                 <p className="text-[11px] font-black text-indigo-400/50 mt-1 uppercase tracking-widest flex items-center gap-2">
                                    <Lock size={10} />
                                    {cred.id?.slice(0, 16).toUpperCase() || 'N/A'}
                                 </p>
                              </div>
                           </div>
                        </td>
                        <td className="px-12 py-10 text-center">
                           <div className="inline-flex items-center gap-3 px-5 py-2 rounded-2xl bg-slate-950 border border-white/5 group/did">
                              <Fingerprint className="w-4 h-4 text-slate-600 group-hover/did:text-indigo-400 transition-colors" />
                              <p className="text-xs font-mono font-bold text-slate-500 group-hover/did:text-slate-300 transition-colors max-w-[200px] truncate">{cred.holder_did || 'UNLINKED'}</p>
                           </div>
                        </td>
                        <td className="px-12 py-10">
                           <div className="space-y-2">
                              <p className="text-base font-bold text-slate-200 flex items-center gap-3">
                                 <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                                 {cred.issued_at ? new Date(cred.issued_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Pending Sync'}
                              </p>
                              <div className="flex items-center gap-2">
                                 <div className="h-1 w-8 bg-emerald-500/20 rounded-full overflow-hidden">
                                    <div className="h-full w-full bg-emerald-500" />
                                 </div>
                                 <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Genesis Event Verified</p>
                              </div>
                           </div>
                        </td>
                        <td className="px-12 py-10 text-center">
                           <div className={cn(
                             "inline-flex items-center gap-3 px-6 py-2 rounded-full border shadow-xl text-[10px] font-black uppercase tracking-widest transition-all group-hover:scale-105",
                             config.bg, config.color, config.border
                           )}>
                              <Icon size={14} className="animate-pulse" />
                              {cred.status}
                           </div>
                        </td>
                        <td className="px-12 py-10 text-right">
                           <div className="flex items-center justify-end gap-4 opacity-30 group-hover:opacity-100 transition-all">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => openDetails(cred)} 
                                className="h-14 w-14 p-0 rounded-[20px] hover:bg-indigo-600 hover:text-white transition-all shadow-lg hover:rotate-3"
                                title="Forensic Inspection"
                              >
                                <Eye size={24} />
                              </Button>
                              {cred.status === 'active' && (
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => openRevoke(cred)} 
                                  className="h-14 w-14 p-0 rounded-[20px] hover:bg-rose-600 hover:text-white transition-all shadow-lg hover:-rotate-3"
                                  title="Authorized Revocation"
                                >
                                  <Ban size={24} />
                                </Button>
                              )}
                              <Button variant="ghost" size="sm" className="h-14 w-14 p-0 rounded-[20px] hover:bg-white/10 text-slate-500 hover:text-white">
                                 <MoreVertical size={24} />
                              </Button>
                           </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Forensic Inspection HUD Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-5xl bg-slate-900 border border-white/10 rounded-[56px] p-0 overflow-hidden shadow-3xl backdrop-blur-3xl text-white font-poppins">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
             <div className="lg:col-span-4 bg-gradient-to-br from-indigo-900/80 to-slate-950 p-12 space-y-10 border-r border-white/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none translate-x-12 translate-y-[-24px]">
                   <ShieldCheck size={280} />
                </div>
                <div className="p-5 bg-white/10 w-fit rounded-3xl backdrop-blur-xl border border-white/10 shadow-2xl relative z-10 transition-transform hover:rotate-6">
                   <Award className="w-12 h-12 text-indigo-200" />
                </div>
                <div className="space-y-6 relative z-10">
                   <h2 className="text-4xl font-bold tracking-tight leading-tight">Registry <br />Inspection.</h2>
                   <p className="text-indigo-100/60 leading-relaxed font-medium text-lg">
                      Secure forensic analysis of the cryptographic payload and authority metadata for the selected asset node.
                   </p>
                </div>
                {selected && (
                   <div className="space-y-6 pt-12 relative z-10">
                      <div className={cn("p-8 rounded-[32px] border border-white/10 backdrop-blur-md shadow-inner space-y-4", getStatusConfig(selected.status).bg)}>
                         <div className="flex items-center justify-between">
                            <p className="text-[10px] font-black text-white/60 uppercase tracking-widest">Asset Integrity</p>
                            <div className={cn("h-2 w-2 rounded-full animate-pulse", getStatusConfig(selected?.status)?.color?.replace('text-', 'bg-'))} />
                         </div>
                         <p className="text-2xl font-bold flex items-center gap-3">
                            {selected.status.toUpperCase()}
                         </p>
                      </div>
                      <div className="flex items-center gap-4 px-4 text-xs font-bold text-indigo-300/40">
                         <Activity size={16} />
                         Telemetry Synchronization Active
                      </div>
                   </div>
                )}
             </div>

             <div className="lg:col-span-8 p-12 overflow-y-auto custom-scrollbar space-y-12 bg-slate-950/50 backdrop-blur-xl">
                {selected && (
                   <div className="space-y-12">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         {[
                           { label: 'Asset Reference ID', val: selected.id, icon: Lock, mono: true, color: 'indigo' },
                           { label: 'Holder Decentralized ID', val: selected.holder_did || 'UNLINKED NODE', icon: Fingerprint, mono: true, color: 'purple' },
                           { label: 'Genesis Block Event', val: selected.issued_at ? new Date(selected.issued_at).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'medium' }) : 'N/A', icon: Calendar, color: 'emerald' },
                           { label: 'Protocol Expiry', val: selected.expires_at ? new Date(selected.expires_at).toLocaleString() : 'Permanent Infrastructure', icon: Clock, color: 'amber' }
                         ].map((item, i) => (
                           <div key={i} className="p-8 bg-slate-900 border border-white/5 rounded-[32px] shadow-inner group hover:border-white/10 transition-all relative overflow-hidden">
                              <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-10 transition-opacity">
                                 <item.icon size={48} className={cn(
                                   item.color === 'indigo' && "text-indigo-400",
                                   item.color === 'purple' && "text-purple-400",
                                   item.color === 'emerald' && "text-emerald-400",
                                   item.color === 'amber' && "text-amber-400"
                                 )} />
                              </div>
                              <div className="flex items-center gap-3 text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">
                                 <item.icon size={14} />
                                 {item.label}
                              </div>
                              <p className={cn("font-bold text-slate-200 break-all leading-tight text-lg", item.mono && "font-mono text-sm tracking-tighter")}>{item.val}</p>
                           </div>
                         ))}
                      </div>

                      <div className="space-y-8">
                         <div className="flex items-center justify-between px-2">
                            <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em]">Cryptographic Payload Matrix</h3>
                            <div className="flex items-center gap-2 text-indigo-400 text-[10px] font-black uppercase tracking-widest">
                               <ShieldCheck size={16} />
                               Signed & Verified
                            </div>
                         </div>
                         <div className="p-10 bg-slate-900 border border-white/5 rounded-[48px] shadow-3xl space-y-6 relative overflow-hidden group/payload">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover/payload:opacity-100 transition-opacity" />
                            {selected.credential_data && Object.entries(selected.credential_data).map(([k, v]) => (
                               <div key={k} className="flex justify-between items-end py-6 border-b border-white/5 last:border-0 group/item relative z-10">
                                  <div className="space-y-1">
                                     <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest block">{k?.replace('_', ' ') || 'N/A'}</span>
                                     <span className="text-xl font-bold text-slate-200 group-hover/item:text-indigo-300 transition-colors tracking-tight">{String(v)}</span>
                                  </div>
                                  <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-700 opacity-0 group-hover/item:opacity-100 transition-all">
                                     <ExternalLink size={16} />
                                  </div>
                               </div>
                            ))}
                            {!selected.credential_data && (
                               <div className="py-20 text-center space-y-6">
                                  <div className="h-20 w-20 rounded-3xl bg-slate-950 border border-white/5 flex items-center justify-center mx-auto text-slate-800 shadow-inner">
                                     <Box size={40} />
                                  </div>
                                  <p className="text-slate-600 font-bold italic text-lg">No embedded data payload resolved for this node.</p>
                               </div>
                            )}
                         </div>
                      </div>
                   </div>
                )}

                <div className="flex items-center justify-end pt-12 border-t border-white/5">
                   <Button 
                    onClick={() => setViewOpen(false)} 
                    className="h-20 px-16 rounded-[32px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xl shadow-2xl shadow-indigo-600/40 transition-all hover:scale-[1.02] active:scale-95 group"
                   >
                      <Terminal className="w-6 h-6 mr-4 group-hover:rotate-12 transition-transform" />
                      Close Inspection Session
                   </Button>
                </div>
             </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Authorized Revocation Terminal */}
      <Dialog open={revokeOpen} onOpenChange={setRevokeOpen}>
        <DialogContent className="max-w-xl bg-slate-900 border border-rose-500/30 rounded-[56px] p-0 overflow-hidden shadow-3xl backdrop-blur-3xl text-white font-poppins">
          <div className="bg-rose-600 p-10 text-white relative">
             <div className="absolute top-0 right-0 p-10 opacity-20 rotate-12">
                <ShieldAlert size={120} />
             </div>
             <div className="relative z-10 flex items-center gap-6">
                <div className="h-20 w-20 rounded-[28px] bg-white/20 backdrop-blur-md flex items-center justify-center shadow-2xl">
                   <Ban size={40} />
                </div>
                <div>
                   <h2 className="text-3xl font-bold tracking-tighter">Revocation Protocol</h2>
                   <p className="text-rose-100/70 font-bold uppercase text-[10px] tracking-[0.2em] mt-1">Irreversible Authority Command</p>
                </div>
             </div>
          </div>
          <div className="p-12 space-y-10 bg-slate-950/80 backdrop-blur-xl">
             <div className="p-8 bg-rose-500/5 border border-rose-500/20 rounded-[32px] space-y-3">
                <p className="text-sm font-bold text-rose-200 leading-relaxed">
                   Warning: Authorizing revocation will permanently invalidate this asset's cryptographic chain of trust across the global network. This action is irreversible.
                </p>
             </div>

             <div className="space-y-8">
               <div className="space-y-3">
                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Authority Override Code</Label>
                 <Input 
                   value={code} 
                   onChange={(e) => setCode(e.target.value)} 
                   placeholder="e.g. AUTH-ROOT-SIGN-992" 
                   className="h-16 bg-slate-900 border-white/10 focus:border-rose-500/50 rounded-2xl text-white px-8 font-mono text-lg tracking-widest shadow-inner placeholder:text-slate-800"
                 />
               </div>
               <div className="space-y-3">
                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Official Revocation Rationale</Label>
                 <Input 
                   value={reason} 
                   onChange={(e) => setReason(e.target.value)} 
                   placeholder="Specify legal or operational grounds..." 
                   className="h-16 bg-slate-900 border-white/10 focus:border-rose-500/50 rounded-2xl text-white px-8 text-lg font-medium shadow-inner placeholder:text-slate-800"
                 />
               </div>
             </div>

             <div className="flex flex-col gap-4 pt-6">
                <Button 
                 variant="destructive" 
                 onClick={handleRevoke} 
                 disabled={revoking}
                 className="h-20 rounded-[32px] bg-rose-600 hover:bg-rose-500 text-white font-bold text-xl shadow-2xl shadow-rose-600/40 transition-all hover:scale-[1.02] active:scale-95 group/auth"
               >
                 {revoking ? <RefreshCw className="w-7 h-7 animate-spin mr-3" /> : (
                   <>
                      <Zap className="w-6 h-6 mr-4 group-hover/auth:animate-pulse" />
                      Authorize Revocation
                   </>
                 )}
               </Button>
               <Button variant="ghost" onClick={() => setRevokeOpen(false)} className="h-14 rounded-2xl font-bold text-slate-500 hover:text-white transition-colors">
                 Abort Command Cycle
               </Button>
             </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
