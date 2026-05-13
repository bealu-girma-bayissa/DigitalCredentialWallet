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
  Globe
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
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
      c.id.toLowerCase().includes(search.toLowerCase()) || 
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
    if (!reason.trim() || !code.trim()) return toast.error('Provide reason and revocation code');
    setRevoking(true);
    try {
      await revokeCredential(selected.id, reason, code);
      toast.success('Credential Revoked');
      setRevokeOpen(false); setReason(''); setCode(''); setSelected(null);
    } catch (e: any) { toast.error(e.message || 'Revocation failed'); }
    finally { setRevoking(false); }
  };

  if (isLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh]">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Globe className="w-8 h-8 text-indigo-400 animate-pulse" />
          </div>
        </div>
        <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Retrieving Global Registry...
        </p>
      </div>
    </div>
  );

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { icon: any; color: string; bg: string; border: string }> = {
      active: { icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
      revoked: { icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
      expired: { icon: Clock, color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20' },
    };
    return configs[status] || configs.expired;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Registry HUD Header */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Box size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-16">
              <div className="space-y-8 max-w-3xl">
                <div className="flex items-center gap-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                    <History className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Asset Registry v4.2</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px] font-black text-cyan-300 uppercase tracking-widest">Immutability Ensured</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
                    Asset <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-indigo-300 to-purple-400">Registry.</span>
                  </h1>
                  <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                    Comprehensive ledger of all credentials issued by your organization. 
                    Monitor status, handle lifecycle events, and export forensic reports.
                  </p>
                </div>

                <div className="flex flex-wrap gap-5">
                  <Button 
                    className="h-16 px-10 rounded-[24px] bg-white text-slate-950 hover:bg-slate-200 font-bold text-lg shadow-2xl transition-all hover:scale-[1.02] active:scale-95 group"
                  >
                    <Download className="w-6 h-6 mr-3 group-hover:translate-y-1 transition-transform" />
                    Export Ledger Report
                  </Button>
                </div>
              </div>

              {/* Stats HUD */}
              <div className="flex-shrink-0 grid grid-cols-2 gap-6">
                {[
                  { label: 'Active Assets', val: stats.active, icon: CheckCircle, color: 'emerald' },
                  { label: 'Revoked Assets', val: stats.revoked, icon: XCircle, color: 'rose' },
                  { label: 'System Growth', val: '+12%', icon: TrendingUp, color: 'indigo' },
                  { label: 'Total Volume', val: stats.total, icon: FileText, color: 'cyan' },
                ].map((stat, i) => (
                  <div key={i} className="bg-slate-800/30 p-8 rounded-[40px] border border-white/5 backdrop-blur-2xl shadow-inner min-w-[200px] space-y-2">
                    <stat.icon className={cn("w-6 h-6 mb-2", 
                      stat.color === 'emerald' ? 'text-emerald-400' : 
                      stat.color === 'rose' ? 'text-rose-400' : 
                      stat.color === 'indigo' ? 'text-indigo-400' : 'text-cyan-400'
                    )} />
                    <p className="text-3xl font-black text-white">{stat.val}</p>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-12">
        {/* Search & Filter HUD */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 bg-slate-900/50 border border-white/5 p-6 rounded-[32px] backdrop-blur-xl">
           <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <Input 
                placeholder="Search ledger by holder DID or asset ID..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-14 h-16 bg-slate-800/50 border-white/5 focus:border-indigo-500/50 rounded-2xl font-medium text-white transition-all shadow-inner" 
              />
           </div>
           <div className="flex items-center gap-3">
              {statuses.map(s => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={cn(
                    "h-12 px-6 rounded-2xl font-bold text-sm transition-all capitalize",
                    filter === s 
                      ? "bg-indigo-600 text-white shadow-lg" 
                      : "text-slate-500 hover:text-white hover:bg-white/5"
                  )}
                >
                  {s}
                </button>
              ))}
           </div>
        </div>

        {/* Ledger Table */}
        <Card className="bg-slate-900 border border-white/10 rounded-[48px] overflow-hidden shadow-2xl backdrop-blur-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10">
                  <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Asset Details</th>
                  <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Holder Identifier</th>
                  <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Timeline</th>
                  <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Trust Status</th>
                  <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {!filtered.length ? (
                  <tr>
                    <td colSpan={5} className="py-32 text-center">
                       <div className="h-20 w-20 rounded-3xl bg-slate-800 flex items-center justify-center text-slate-600 mx-auto mb-6 shadow-inner">
                          <FileText size={40} />
                       </div>
                       <p className="text-xl font-bold text-white">No Assets Recorded</p>
                       <p className="text-slate-500 font-medium">The registry is empty or no assets match your current filter.</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((cred: any) => {
                    const config = getStatusConfig(cred.status);
                    const Icon = config.icon;
                    return (
                      <tr key={cred.id} className="group hover:bg-white/[0.02] transition-colors">
                        <td className="px-10 py-8">
                           <div className="flex items-center gap-4">
                              <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center border", config.bg, config.border)}>
                                 <FileText className={cn("w-6 h-6", config.color)} />
                              </div>
                              <div>
                                 <p className="font-bold text-white group-hover:text-indigo-300 transition-colors">{cred.credential_type_name || 'Standard Asset'}</p>
                                 <p className="text-[10px] font-mono text-slate-600 mt-1 uppercase tracking-tighter">{cred.id.slice(0, 16)}...</p>
                              </div>
                           </div>
                        </td>
                        <td className="px-10 py-8">
                           <p className="text-sm font-medium text-slate-400 max-w-[180px] truncate">{cred.holder_did || 'Unlinked Asset'}</p>
                        </td>
                        <td className="px-10 py-8">
                           <div className="space-y-1">
                              <p className="text-xs font-bold text-slate-300 flex items-center gap-2">
                                 <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                                 {cred.issued_at ? new Date(cred.issued_at).toLocaleDateString() : 'Pending'}
                              </p>
                              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Creation Event</p>
                           </div>
                        </td>
                        <td className="px-10 py-8">
                           <div className={cn(
                             "inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest",
                             config.bg, config.color, config.border
                           )}>
                              <Icon size={12} className="animate-pulse" />
                              {cred.status}
                           </div>
                        </td>
                        <td className="px-10 py-8 text-right">
                           <div className="flex items-center justify-end gap-3 opacity-40 group-hover:opacity-100 transition-opacity">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => openDetails(cred)} 
                                className="h-12 w-12 p-0 rounded-2xl hover:bg-indigo-500 hover:text-white transition-all"
                              >
                                <Eye size={20} />
                              </Button>
                              {cred.status === 'active' && (
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => openRevoke(cred)} 
                                  className="h-12 w-12 p-0 rounded-2xl hover:bg-rose-500 hover:text-white transition-all"
                                >
                                  <Ban size={20} />
                                </Button>
                              )}
                              <Button variant="ghost" size="sm" className="h-12 w-12 p-0 rounded-2xl hover:bg-white/5">
                                 <MoreVertical size={20} />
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

      {/* Forensic Inspection HUD */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-4xl bg-slate-900 border border-white/10 rounded-[48px] p-0 overflow-hidden shadow-3xl backdrop-blur-3xl text-white font-poppins">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[500px]">
             <div className="lg:col-span-4 bg-gradient-to-br from-indigo-900 to-slate-950 p-10 space-y-8 border-r border-white/5 relative">
                <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                   <ShieldCheck size={200} />
                </div>
                <div className="p-3 bg-white/10 w-fit rounded-2xl backdrop-blur-md">
                   <Award className="w-8 h-8 text-indigo-300" />
                </div>
                <div className="space-y-4 relative z-10">
                   <h2 className="text-3xl font-bold tracking-tight">Proof Inspection</h2>
                   <p className="text-indigo-200/60 leading-relaxed font-medium">
                      Examine the cryptographic payload and metadata of this recorded asset.
                   </p>
                </div>
                {selected && (
                   <div className="space-y-4 pt-10 relative z-10">
                      <div className={cn("p-4 rounded-2xl border flex items-center justify-between", getStatusConfig(selected.status).bg, getStatusConfig(selected.status).border)}>
                         <p className="text-[10px] font-black text-white/60 uppercase tracking-widest">Asset Integrity</p>
                         <Badge className={cn("font-black text-[9px] border px-2 py-0.5 uppercase", getStatusConfig(selected.status).bg, getStatusConfig(selected.status).color, getStatusConfig(selected.status).border)}>
                            {selected.status}
                         </Badge>
                      </div>
                   </div>
                )}
             </div>

             <div className="lg:col-span-8 p-10 overflow-y-auto custom-scrollbar space-y-10 bg-slate-950">
                {selected && (
                   <div className="space-y-10">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         {[
                           { label: 'Asset Reference ID', val: selected.id, icon: Lock, mono: true },
                           { label: 'Holder Decentralized ID', val: selected.holder_did || 'N/A', icon: Fingerprint, mono: true },
                           { label: 'Genesis Event', val: selected.issued_at ? new Date(selected.issued_at).toLocaleString() : 'N/A', icon: Calendar },
                           { label: 'System Expiry', val: selected.expires_at ? new Date(selected.expires_at).toLocaleString() : 'Permanent Asset', icon: Clock }
                         ].map((item, i) => (
                           <div key={i} className="p-5 bg-slate-900 border border-white/5 rounded-2xl shadow-inner group hover:border-indigo-500/20 transition-colors">
                              <div className="flex items-center gap-2 text-[10px] font-black text-slate-600 uppercase tracking-widest mb-2">
                                 <item.icon size={12} />
                                 {item.label}
                              </div>
                              <p className={cn("font-bold text-slate-200 break-all", item.mono && "font-mono text-xs")}>{item.val}</p>
                           </div>
                         ))}
                      </div>

                      <div className="space-y-6">
                         <div className="flex items-center justify-between">
                            <h3 className="text-sm font-black text-slate-500 uppercase tracking-[0.2em]">Cryptographic Payload</h3>
                            <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 font-black text-[9px]">DECRYPTED</Badge>
                         </div>
                         <div className="p-8 bg-slate-900 border border-white/5 rounded-[32px] shadow-inner space-y-4">
                            {selected.credential_data && Object.entries(selected.credential_data).map(([k, v]) => (
                               <div key={k} className="flex justify-between items-center py-4 border-b border-white/5 last:border-0 group">
                                  <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{k}</span>
                                  <span className="text-sm font-bold text-slate-200 group-hover:text-indigo-300 transition-colors">{String(v)}</span>
                               </div>
                            ))}
                            {!selected.credential_data && <p className="text-slate-600 italic text-sm text-center py-10">No embedded data payload found in this asset.</p>}
                         </div>
                      </div>
                   </div>
                )}

                <div className="flex items-center justify-end pt-10 border-t border-white/5">
                   <Button onClick={() => setViewOpen(false)} className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-2xl shadow-indigo-600/30 transition-all">
                      Close Inspection Window
                   </Button>
                </div>
             </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Revocation Terminal */}
      <Dialog open={revokeOpen} onOpenChange={setRevokeOpen}>
        <DialogContent className="max-w-md bg-slate-900 border border-rose-500/30 rounded-[48px] p-10 overflow-hidden shadow-3xl backdrop-blur-3xl text-white">
          <div className="space-y-8">
            <div className="flex items-center gap-4">
               <div className="h-14 w-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                  <Ban size={28} />
               </div>
               <div>
                  <h2 className="text-2xl font-bold tracking-tight text-white">Asset Revocation</h2>
                  <p className="text-rose-200/50 text-sm font-medium">Irreversible lifecycle event.</p>
               </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Revocation Authority Code</Label>
                <Input 
                  value={code} 
                  onChange={(e) => setCode(e.target.value)} 
                  placeholder="e.g. SYSTEM-AUTH-456" 
                  className="h-14 bg-slate-950 border-white/10 focus:border-rose-500/50 rounded-2xl text-white px-6 font-mono text-sm"
                />
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Rejection Rationale</Label>
                <Input 
                  value={reason} 
                  onChange={(e) => setReason(e.target.value)} 
                  placeholder="Legal or operational reason" 
                  className="h-14 bg-slate-950 border-white/10 focus:border-rose-500/50 rounded-2xl text-white px-6 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-4">
               <Button 
                variant="destructive" 
                onClick={handleRevoke} 
                disabled={revoking}
                className="h-16 rounded-[24px] bg-rose-600 hover:bg-rose-500 text-white font-bold shadow-2xl shadow-rose-600/30 transition-all"
              >
                {revoking ? <RefreshCw className="w-5 h-5 animate-spin mr-2" /> : 'Authorize Irreversible Revocation'}
              </Button>
              <Button variant="ghost" onClick={() => setRevokeOpen(false)} className="h-14 rounded-2xl font-bold text-slate-500 hover:text-white">
                Abort Command
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
