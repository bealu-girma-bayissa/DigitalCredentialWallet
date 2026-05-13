import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { 
  FileText, 
  RefreshCw,
  Download,
  Filter,
  Calendar,
  Search,
  Activity,
  History,
  Terminal,
  Shield,
  Cpu,
  Layers,
  ArrowRight,
  MoreVertical,
  Clock,
  User,
  Database,
  Lock,
  Globe,
  Zap,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Fingerprint
} from 'lucide-react';
import { useAuditLogs } from '@/modules/admin/features/audit-logs/audit-logs.hook';
import { Loader } from '@/shared/components/Loader';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/shared/utils/cn';

export function AdminAuditLogsPage() {
  const [actionFilter, setActionFilter] = useState<string | undefined>(undefined);
  const [resourceFilter, setResourceFilter] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { logs, isLoading, reload, exportLogs } = useAuditLogs({
    action_type: actionFilter,
    target_table: resourceFilter,
  });

  const handleExport = async () => {
    try {
      await exportLogs();
    } catch (error) {
      // Error already handled in hook
    }
  };

  const filteredLogs = logs.filter(log => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      log.action_type?.toLowerCase().includes(query) ||
      log.actor_email?.toLowerCase().includes(query) ||
      log.target_table?.toLowerCase().includes(query) ||
      log.ip_address?.toLowerCase().includes(query)
    );
  });

  const actionTypes = [
    { value: 'all', label: 'All Actions' },
    { value: 'create', label: 'Creation' },
    { value: 'update', label: 'Modification' },
    { value: 'delete', label: 'Purge' },
    { value: 'login', label: 'Authentication' },
    { value: 'logout', label: 'Termination' },
    { value: 'approve', label: 'Authorization' },
    { value: 'reject', label: 'Revocation' },
  ];

  const resourceTypes = [
    { value: 'all', label: 'All Resources' },
    { value: 'user', label: 'Identity Node' },
    { value: 'organization', label: 'Entity Registry' },
    { value: 'credential', label: 'Asset Vault' },
    { value: 'verification', label: 'Trust Handshake' },
  ];

  const getActionConfig = (action: string) => {
    const act = action?.toLowerCase() || '';
    if (act.includes('create') || act.includes('login') || act.includes('approve')) 
      return { color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: CheckCircle };
    if (act.includes('delete') || act.includes('reject') || act.includes('revoke')) 
      return { color: 'text-rose-400', bg: 'bg-rose-500/10', icon: XCircle };
    if (act.includes('update')) 
      return { color: 'text-amber-400', bg: 'bg-amber-500/10', icon: Zap };
    return { color: 'text-indigo-400', bg: 'bg-indigo-500/10', icon: Activity };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-slate-950">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Terminal className="w-8 h-8 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <p className="text-slate-400 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Reconstructing Forensic Stream...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32 space-y-12 font-poppins">
      
      {/* Forensic Header HUD */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-slate-900 border-b border-white/10 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Fingerprint size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-12">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                <History className="w-4 h-4 text-indigo-400" />
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Forensic Audit Stream</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1]">
                System <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-400">Telemetry.</span>
              </h1>
              <p className="text-slate-400 text-xl font-medium leading-relaxed max-w-2xl">
                Immutably recorded ledger of every administrative action, authorization event, and access protocol within the ecosystem.
              </p>
            </div>
            <div className="flex gap-4">
              <Button 
                onClick={handleExport}
                className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg shadow-2xl shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
              >
                <Download className="w-6 h-6 mr-3 group-hover:translate-y-1 transition-transform duration-300" />
                Export Ledger
              </Button>
              <Button 
                variant="outline"
                onClick={reload}
                className="h-16 px-8 rounded-[24px] border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold backdrop-blur-xl transition-all"
              >
                <RefreshCw className="w-5 h-5 mr-3" />
                Refresh Stream
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-12">
        
        {/* Activity Intelligence HUD */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Logged Events', val: logs.length, icon: Activity, color: 'indigo' },
            { label: 'Authorized Actions', val: logs.filter(l => ['create', 'approve', 'login'].includes(l.action_type?.toLowerCase() || '')).length, icon: CheckCircle, color: 'emerald' },
            { label: 'Critical Protocol', val: logs.filter(l => ['delete', 'reject', 'revoke'].includes(l.action_type?.toLowerCase() || '')).length, icon: XCircle, color: 'rose' },
            { label: 'Identity Nodes', val: new Set(logs.map(l => l.actor_email)).size, icon: User, color: 'indigo' },
          ].map((stat, i) => (
            <div key={i} className="relative group p-8 rounded-[40px] bg-slate-900 border border-white/5 hover:border-white/10 transition-all shadow-inner overflow-hidden">
               <div className={cn(
                 "absolute top-0 right-0 p-8 opacity-5 pointer-events-none translate-x-4 translate-y-[-4px]",
                 stat.color === 'indigo' && "text-indigo-400",
                 stat.color === 'emerald' && "text-emerald-400",
                 stat.color === 'rose' && "text-rose-400"
               )}>
                  <stat.icon size={80} />
               </div>
               <div className="relative z-10 space-y-2">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-4xl font-bold text-white">{stat.val}</p>
               </div>
            </div>
          ))}
        </div>

        {/* Forensic Filter Interface */}
        <Card className="bg-slate-900/50 border border-white/5 rounded-[48px] p-10 shadow-3xl backdrop-blur-3xl">
           <div className="flex flex-col xl:flex-row gap-8 items-end">
              <div className="flex-1 w-full space-y-3">
                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Global Search</Label>
                 <div className="relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                    <Input
                      placeholder="Trace by action type, actor email, target resource or IP address..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-16 pl-16 rounded-[24px] bg-slate-950 border-white/5 focus:ring-indigo-500/20 text-white font-medium shadow-inner"
                    />
                 </div>
              </div>
              <div className="w-full xl:w-72 space-y-3">
                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Protocol Action</Label>
                 <Select value={actionFilter || 'all'} onValueChange={(v) => setActionFilter(v === 'all' ? undefined : v)}>
                    <SelectTrigger className="h-16 rounded-[24px] bg-slate-950 border-white/5 text-white font-bold">
                       <SelectValue placeholder="Action Protocol" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 rounded-2xl text-white">
                       {actionTypes.map(type => <SelectItem key={type.value} value={type.value || 'all'} className="rounded-xl">{type.label}</SelectItem>)}
                    </SelectContent>
                 </Select>
              </div>
              <div className="w-full xl:w-72 space-y-3">
                 <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-2">Resource Target</Label>
                 <Select value={resourceFilter || 'all'} onValueChange={(v) => setResourceFilter(v === 'all' ? undefined : v)}>
                    <SelectTrigger className="h-16 rounded-[24px] bg-slate-950 border-white/5 text-white font-bold">
                       <SelectValue placeholder="Resource Node" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 rounded-2xl text-white">
                       {resourceTypes.map(type => <SelectItem key={type.value} value={type.value || 'all'} className="rounded-xl">{type.label}</SelectItem>)}
                    </SelectContent>
                 </Select>
              </div>
           </div>
        </Card>

        {/* Immersive Audit Stream */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-6">
             <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <Terminal className="w-6 h-6 text-indigo-400" />
                Ledger Stream
             </h2>
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{filteredLogs.length} Entries Recorded</p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {filteredLogs.length === 0 ? (
              <div className="py-32 text-center space-y-6 bg-slate-900/50 rounded-[48px] border-2 border-dashed border-white/5">
                <div className="h-24 w-24 rounded-[32px] bg-slate-950 flex items-center justify-center mx-auto text-slate-700 shadow-inner">
                  <FileText size={48} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-white">No Forensic Matches</h3>
                  <p className="text-slate-500 max-w-sm mx-auto font-medium">Your search query did not yield any results in the current ledger stream.</p>
                </div>
              </div>
            ) : (
              filteredLogs.map((log) => {
                const config = getActionConfig(log.action_type);
                const ActionIcon = config.icon;
                
                return (
                  <div key={log.id} className="group relative">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-white/10 to-transparent rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Card className="relative bg-slate-900/50 border border-white/5 rounded-[40px] overflow-hidden backdrop-blur-xl shadow-2xl transition-all group-hover:translate-y-[-2px]">
                      <CardContent className="p-10">
                        <div className="flex flex-col xl:flex-row items-center justify-between gap-12">
                          
                          {/* Time & Actor */}
                          <div className="flex items-center gap-8 flex-1 w-full min-w-0">
                             <div className="flex flex-col items-center justify-center p-4 rounded-3xl bg-slate-950 border border-white/5 min-w-[100px] shadow-inner">
                                <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                <span className="text-xs font-bold text-white">{new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                             </div>
                             <div className="space-y-3 flex-1 min-w-0">
                                <div className="flex items-center gap-3">
                                   <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                                      <User size={16} />
                                   </div>
                                   <p className="font-bold text-white truncate text-lg leading-none">{log.actor_email || log.actor || 'System'}</p>
                                </div>
                                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                                   <span className="flex items-center gap-2"><Globe size={14} className="text-slate-600" /> IP: {log.ip_address || 'Internal'}</span>
                                   <span className="flex items-center gap-2"><Database size={14} className="text-slate-600" /> Resource: {log.target_table || 'Core System'}</span>
                                </div>
                             </div>
                          </div>

                          {/* Action HUD */}
                          <div className="flex items-center gap-8 w-full xl:w-auto xl:border-l xl:border-white/5 xl:pl-12">
                             <div className="flex-1 xl:flex-none space-y-2">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest text-center xl:text-left px-1">Protocol Action</p>
                                <div className={cn(
                                  "flex items-center gap-3 px-5 py-2.5 rounded-full border shadow-lg whitespace-nowrap",
                                  config.bg, config.color, "border-white/5"
                                )}>
                                   <ActionIcon size={16} />
                                   <span className="text-xs font-black uppercase tracking-[0.1em]">{log.action_type || 'Unknown'}</span>
                                </div>
                             </div>
                             
                             <div className="hidden sm:block space-y-2 max-w-[200px]">
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest px-1">Node Reference</p>
                                <p className="text-[11px] font-mono font-bold text-slate-400 truncate bg-slate-950 p-2.5 rounded-xl border border-white/5">
                                   {log.target_id || 'Global-Scope'}
                                </p>
                             </div>

                             <Button
                               variant="ghost"
                               className="h-14 w-14 p-0 rounded-2xl text-slate-600 hover:text-white hover:bg-white/5 group"
                             >
                                <MoreVertical size={20} className="group-hover:scale-110 transition-transform" />
                             </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
