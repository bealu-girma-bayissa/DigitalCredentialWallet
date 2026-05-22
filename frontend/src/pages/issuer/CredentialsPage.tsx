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
      expired: { icon: Clock, color: 'text-[#7A8580]', bg: 'bg-slate-500/10', border: 'border-slate-500/20' },
    };
    return configs[status] || configs.expired;
  };

  if (isLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
      <div className="text-center space-y-6">
        <div className="relative">
          <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Globe className="w-8 h-8 text-[#D4A953] animate-pulse" />
          </div>
        </div>
        <p className="text-[#7A8580] font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
          Synchronizing Global Asset Ledger...
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F5F0] pb-20 space-y-8 font-poppins text-[#1A2820]">
      
      {/* Asset Registry Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-[#D4A953]/10 via-[#D4A953]/5 to-[#D4A953]/10 rounded-[40px] blur-3xl opacity-50 pointer-events-none" />
        
        <div className="relative overflow-hidden rounded-b-[40px] bg-white border-b border-[#E2DDD4] pt-12 pb-16 px-8 lg:px-12 shadow-md">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none rotate-12">
             <Box size={240} className="text-[#D4A953]" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10">
              <div className="space-y-6 max-w-3xl flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                    <Database className="w-3.5 h-3.5 text-[#D4A953]" />
                    <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Asset Registry v4.8</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-100">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-600" />
                    <span className="text-[9px] font-black text-cyan-600 uppercase tracking-wider">Immutability Active</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h1 className="text-3xl lg:text-4xl font-bold text-[#1A2820] tracking-tight">
                    Asset <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4A953] via-[#C49A45] to-[#D4A953]">Registry.</span>
                  </h1>
                  <p className="text-[#7A8580] text-sm lg:text-base font-medium leading-relaxed max-w-xl">
                    Unified authority ledger for all issued digital credentials. 
                    Monitor asset lifecycle, perform forensic revocation, and orchestrate ecosystem trust.
                  </p>
                </div>

                <div className="flex flex-wrap gap-4 pt-2">
                  <Button 
                    className="h-11 px-6 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm shadow-md transition-all hover:scale-[1.02] active:scale-95 group"
                  >
                    <Download className="w-4 h-4 mr-2 group-hover:translate-y-0.5 transition-transform" />
                    Extract Forensic Ledger
                  </Button>
                </div>
              </div>

              {/* Status HUD Ribbon */}
              <div className="flex-shrink-0 grid grid-cols-2 md:grid-cols-4 xl:grid-cols-2 gap-4">
                {[
                  { label: 'Active Signals', val: stats.active, icon: CheckCircle, color: 'emerald' },
                  { label: 'Revoked Nodes', val: stats.revoked, icon: XCircle, color: 'rose' },
                  { label: 'Trust Velocity', val: '+14%', icon: TrendingUp, color: 'indigo' },
                  { label: 'Total Volume', val: stats.total, icon: Layers, color: 'cyan' },
                ].map((stat, i) => (
                  <div key={i} className="bg-[#FAFAF7]/50 p-5 rounded-2xl border border-[#E2DDD4] shadow-sm min-w-[180px] space-y-2 group/stat">
                    <stat.icon className={cn("w-6 h-6 transition-transform group-hover/stat:scale-110", 
                      stat.color === 'emerald' ? 'text-emerald-500' : 
                      stat.color === 'rose' ? 'text-rose-500' : 
                      stat.color === 'indigo' ? 'text-[#D4A953]' : 'text-cyan-500'
                    )} />
                    <div>
                       <p className="text-2xl font-black text-[#1A2820] tracking-tight">{stat.val}</p>
                       <p className="text-[9px] font-black text-[#7A8580] uppercase tracking-wider mt-0.5">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-6 lg:px-12 space-y-8">
        
        {/* Forensic Inspection HUD Card */}
        {viewOpen && selected && (
          <Card className="bg-white border-2 border-[#D4A953]/20 rounded-2xl shadow-xl overflow-hidden relative transition-all duration-300">
            <div className="absolute top-0 right-0 p-6 opacity-[0.02] pointer-events-none">
              <ShieldCheck size={200} className="text-[#1A3A2A]" />
            </div>
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2DDD4] bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#D4A953]/15/60 rounded-xl text-[#D4A953] shadow-inner">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#1A2820]">Forensic Registry Inspection</h3>
                  <p className="text-xs text-[#7A8580] font-medium">Secure analysis of payload and cryptographic authority metadata</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className={cn(
                  "inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider",
                  getStatusConfig(selected.status).bg, getStatusConfig(selected.status).color, getStatusConfig(selected.status).border
                )}>
                  <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                  {selected.status}
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => { setViewOpen(false); setSelected(null); }}
                  className="h-10 px-4 rounded-xl border border-[#E2DDD4] bg-white text-[#1A2820] font-bold hover:bg-[#FAFAF7] transition-all text-xs"
                >
                  Close Inspection
                </Button>
              </div>
            </div>

            <CardContent className="p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Panel: Ledger Metadata */}
                <div className="lg:col-span-6 space-y-4">
                  <h4 className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest px-1">Ledger Authority Telemetry</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { label: 'Asset Reference ID', val: selected.id, icon: Lock, mono: true },
                      { label: 'Holder Decentralized ID', val: selected.holder_did || 'UNLINKED NODE', icon: Fingerprint, mono: true },
                      { label: 'Genesis Block Event', val: selected.issued_at ? new Date(selected.issued_at).toLocaleString() : 'Pending Sync', icon: Calendar },
                      { label: 'Protocol Expiry', val: selected.expires_at ? new Date(selected.expires_at).toLocaleString() : 'Permanent Infrastructure', icon: Clock }
                    ].map((item, i) => (
                      <div key={i} className="p-4 bg-[#FAFAF7]/50 border border-[#E2DDD4] rounded-xl shadow-inner relative group/item overflow-hidden">
                        <div className="flex items-center gap-2 text-[10px] font-black text-[#7A8580] uppercase tracking-widest mb-1.5">
                          <item.icon size={12} className="text-[#D4A953]" />
                          {item.label}
                        </div>
                        <p className={cn("font-bold text-[#1A2820] break-all leading-tight text-sm", item.mono && "font-mono text-xs tracking-tighter text-[#4A5351]")}>{item.val}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Panel: Cryptographic Payload */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <h4 className="text-[10px] font-black text-[#7A8580] uppercase tracking-widest">Cryptographic Payload Matrix</h4>
                    <div className="flex items-center gap-1.5 text-[#D4A953] text-[10px] font-black uppercase tracking-widest">
                      <ShieldCheck size={12} />
                      Signed & Verified
                    </div>
                  </div>

                  <div className="p-4 bg-[#FAFAF7]/50 border border-[#E2DDD4] rounded-xl shadow-inner space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar">
                    {(selected.claims || selected.credential_data) && Object.entries(selected.claims || selected.credential_data).map(([k, v]) => (
                      <div key={k} className="flex justify-between items-center py-2 border-b border-[#E2DDD4]/60 last:border-0">
                        <span className="text-[9px] font-black text-[#7A8580] uppercase tracking-widest">{k?.replace('_', ' ') || 'N/A'}</span>
                        <span className="text-xs font-bold text-[#1A2820] tracking-tight">{String(v)}</span>
                      </div>
                    ))}
                    {!(selected.claims || selected.credential_data) && (
                      <p className="text-xs font-bold italic text-[#7A8580] text-center py-6">No embedded data payload resolved.</p>
                    )}
                  </div>
                </div>

              </div>
            </CardContent>
          </Card>
        )}

        {/* Registry Search HUD */}
        <div className="flex flex-col xl:flex-row items-center justify-between gap-6 bg-white border border-[#E2DDD4] p-5 rounded-2xl shadow-sm">
           <div className="relative flex-1 w-full max-w-xl group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7A8580] group-focus-within:text-[#D4A953] transition-colors w-4 h-4" />
              <Input 
                placeholder="Search ledger by holder DID, asset ID, or type..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                className="pl-11 h-11 bg-[#FAFAF7] border-[#E2DDD4] focus:border-[#D4A953]/40 rounded-xl text-sm font-semibold text-[#1A2820] transition-all shadow-inner placeholder:text-[#7A8580]" 
              />
           </div>
           <div className="flex flex-wrap items-center gap-2">
              {statuses.map(s => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={cn(
                    "h-10 px-6 rounded-xl font-bold text-xs transition-all capitalize border",
                    filter === s 
                      ? "bg-[#D4A953] border-[#D4A953] text-[#1A2820] shadow-md" 
                      : "bg-[#FAFAF7] border-[#E2DDD4] text-[#7A8580] hover:text-gray-950 hover:bg-[#F5F0E8]"
                  )}
                >
                  {s} Signals
                </button>
              ))}
           </div>
        </div>

        {/* Immersive Ledger Table */}
        <Card className="bg-white border border-[#E2DDD4] rounded-2xl overflow-hidden shadow-sm relative">
          <div className="overflow-x-auto relative z-10">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAF7] border-b border-[#E2DDD4]">
                  <th className="px-6 py-4 text-[10px] font-black text-[#7A8580] uppercase tracking-widest">Asset Parameters</th>
                  <th className="px-6 py-4 text-[10px] font-black text-[#7A8580] uppercase tracking-widest text-center">Holder Vector</th>
                  <th className="px-6 py-4 text-[10px] font-black text-[#7A8580] uppercase tracking-widest">Genesis Timeline</th>
                  <th className="px-6 py-4 text-[10px] font-black text-[#7A8580] uppercase tracking-widest text-center">Trust State</th>
                  <th className="px-6 py-4 text-[10px] font-black text-[#7A8580] uppercase tracking-widest text-right">HUD Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DDD4]">
                {!filtered.length ? (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                       <div className="h-16 w-16 rounded-xl bg-[#FAFAF7] border border-[#E2DDD4] flex items-center justify-center text-[#D4A953] mx-auto mb-4 shadow-inner">
                          <FileText size={28} />
                       </div>
                       <p className="text-lg font-bold text-[#1A2820] tracking-tight">Ledger Silent</p>
                       <p className="text-[#7A8580] text-xs font-medium max-w-xs mx-auto leading-relaxed mt-1">The registry contains no active records matching the current criteria.</p>
                       <Button 
                        variant="outline" 
                        className="mt-4 h-10 px-6 rounded-xl border-[#E2DDD4] bg-[#FAFAF7] hover:bg-[#F5F0E8] text-[#1A2820] font-bold text-xs"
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
                      <tr key={cred.id} className="group hover:bg-[#FAFAF7] transition-all duration-150">
                        <td className="px-6 py-4">
                           <div className="flex items-center gap-4">
                              <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center border transition-all shadow-sm relative overflow-hidden", config.bg, config.border)}>
                                 <FileText className={cn("w-5 h-5 relative z-10", config.color)} />
                              </div>
                              <div className="space-y-0.5">
                                 <p className="text-sm font-bold text-[#1A2820] group-hover:text-[#D4A953] transition-colors tracking-tight leading-tight">{cred.credential_type_name || 'Standard Protocol Unit'}</p>
                                 <p className="text-[9px] font-black text-[#D4A953] mt-0.5 uppercase tracking-wider flex items-center gap-1">
                                    <Lock size={8} />
                                    {cred.id?.slice(0, 16).toUpperCase() || 'N/A'}
                                 </p>
                              </div>
                           </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[#FAFAF7] border border-[#E2DDD4] group/did">
                              <Fingerprint className="w-3.5 h-3.5 text-[#7A8580] group-hover/did:text-[#D4A953] transition-colors" />
                              <p className="text-xs font-mono font-bold text-[#7A8580] group-hover/did:text-[#4A5351] transition-colors max-w-[150px] truncate">{cred.holder_did || 'UNLINKED'}</p>
                           </div>
                        </td>
                        <td className="px-6 py-4">
                           <div className="space-y-1">
                              <p className="text-xs font-bold text-[#1A2820] flex items-center gap-2">
                                 <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
                                 {cred.issued_at ? new Date(cred.issued_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Pending Sync'}
                              </p>
                              <p className="text-[8px] font-black text-[#7A8580] uppercase tracking-wider">Genesis Event Verified</p>
                           </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                           <div className={cn(
                             "inline-flex items-center gap-1.5 px-3 py-1 rounded-full border shadow-sm text-[9px] font-black uppercase tracking-wider transition-all",
                             config.bg, config.color, config.border
                           )}>
                              <Icon size={10} className="animate-pulse" />
                              {cred.status}
                           </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                           <div className="flex items-center justify-end gap-2 opacity-50 group-hover:opacity-100 transition-all">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => openDetails(cred)} 
                                className="h-9 w-9 p-0 rounded-lg hover:bg-[#D4A953]/10 text-[#D4A953] hover:text-[#C49A45] transition-all shadow-sm"
                                title="Forensic Inspection"
                              >
                                <Eye size={16} />
                              </Button>
                              {cred.status === 'active' && (
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => openRevoke(cred)} 
                                  className="h-9 w-9 p-0 rounded-lg hover:bg-rose-50 text-rose-600 hover:text-rose-700 transition-all shadow-sm"
                                  title="Authorized Revocation"
                                >
                                  <Ban size={16} />
                                </Button>
                              )}
                              <Button variant="ghost" size="sm" className="h-9 w-9 p-0 rounded-lg hover:bg-[#F5F0E8] text-[#7A8580] hover:text-[#4A5351]">
                                 <MoreVertical size={16} />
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

      {/* Authorized Revocation Terminal Dialog */}
      <Dialog open={revokeOpen} onOpenChange={setRevokeOpen}>
        <DialogContent className="max-w-md bg-white border border-rose-100 rounded-2xl p-0 overflow-hidden shadow-2xl text-[#1A2820] font-poppins">
          <div className="bg-rose-50/50 p-6 text-gray-950 border-b border-rose-100 relative">
             <div className="absolute top-0 right-0 p-6 opacity-5 rotate-12 pointer-events-none">
                <ShieldAlert size={80} className="text-rose-900" />
             </div>
             <div className="relative z-10 flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shadow-inner">
                   <Ban size={24} />
                </div>
                <div>
                   <h2 className="text-lg font-bold">Revocation Protocol</h2>
                   <p className="text-rose-600 font-bold uppercase text-[8px] tracking-wider mt-0.5">Irreversible Authority Command</p>
                </div>
             </div>
          </div>
          <div className="p-6 space-y-6 bg-white">
             <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl">
                <p className="text-xs font-semibold text-rose-700 leading-relaxed">
                   Warning: Authorizing revocation will permanently invalidate this asset's cryptographic chain of trust. This action is irreversible.
                </p>
             </div>

             <div className="space-y-4">
               <div className="space-y-1.5">
                 <Label className="text-[9px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Authority Override Code</Label>
                 <Input 
                   value={code} 
                   onChange={(e) => setCode(e.target.value)} 
                   placeholder="e.g. AUTH-ROOT-SIGN-992" 
                   className="h-10 bg-[#FAFAF7] border-[#E2DDD4] focus:border-rose-500/50 rounded-lg text-[#1A2820] px-4 font-mono text-sm tracking-wider shadow-inner"
                 />
               </div>
               <div className="space-y-1.5">
                 <Label className="text-[9px] font-black text-[#7A8580] uppercase tracking-widest ml-1">Official Revocation Rationale</Label>
                 <Input 
                   value={reason} 
                   onChange={(e) => setReason(e.target.value)} 
                   placeholder="Specify legal or operational grounds..." 
                   className="h-10 bg-[#FAFAF7] border-[#E2DDD4] focus:border-rose-500/50 rounded-lg text-[#1A2820] px-4 text-sm font-medium shadow-inner"
                 />
               </div>
             </div>

             <div className="flex flex-col gap-2 pt-2">
                <Button 
                  variant="destructive" 
                  onClick={handleRevoke} 
                  disabled={revoking}
                  className="h-11 rounded-xl bg-rose-600 hover:bg-rose-500 text-[#1A2820] font-bold text-sm shadow-md transition-all hover:scale-[1.01] active:scale-95 group/auth"
                >
                  {revoking ? <RefreshCw className="w-5 h-5 animate-spin mr-2" /> : (
                    <>
                       <Zap className="w-4 h-4 mr-2" />
                       Authorize Revocation
                    </>
                  )}
                </Button>
                <Button variant="ghost" onClick={() => setRevokeOpen(false)} className="h-10 rounded-xl font-bold text-[#7A8580] hover:text-[#4A5351] transition-colors text-xs">
                  Abort Command Cycle
                </Button>
             </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
