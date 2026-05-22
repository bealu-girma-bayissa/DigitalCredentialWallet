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
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-[#F7F5F0]">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-[#D4A953] rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Terminal className="w-8 h-8 text-[#D4A953] animate-pulse" />
            </div>
          </div>
          <p className="text-[#7A8580] font-bold text-xs uppercase tracking-widest animate-pulse">Loading audit logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] pb-12 space-y-8 font-poppins">
      
      {/* Header */}
      <div className="relative bg-white border-b border-[#E2DDD4] overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-[0.02] pointer-events-none rotate-12">
          <Fingerprint size={280} className="text-[#D4A953]" />
        </div>
        <div className="absolute bottom-0 left-10 p-4 opacity-[0.02] pointer-events-none -rotate-12">
          <History size={180} className="text-[#D4A953]" />
        </div>

        <div className="relative max-w-[1500px] mx-auto px-6 lg:px-10 pt-12 pb-16">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="space-y-6 max-w-3xl flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4A953]/10 border border-[#D4A953]/20 shadow-inner">
                  <History className="w-3.5 h-3.5 text-[#D4A953]" />
                  <span className="text-[9px] font-black text-[#D4A953] uppercase tracking-wider">Forensic Audit Stream</span>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A3A2A]/10 border border-[#1A3A2A]/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1A3A2A] animate-pulse" />
                  <span className="text-[9px] font-black text-[#1A3A2A] uppercase tracking-wider">System Online</span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[#D4A953] text-xs font-bold uppercase tracking-widest leading-none">Audit</p>
                <h1 className="text-3xl lg:text-4xl font-extrabold text-[#1A2820] tracking-tight">
                  System Telemetry
                </h1>
                <p className="text-[#7A8580] text-sm lg:text-base font-medium leading-relaxed max-w-xl">
                  Immutably recorded ledger of every administrative action, authorization event, and access protocol within the ecosystem.
                </p>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <Button 
                  onClick={handleExport}
                  className="h-11 px-6 rounded-xl bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold text-sm shadow-md transition-all hover:scale-[1.02] active:scale-95 group"
                >
                  <Download className="w-4 h-4 mr-2 group-hover:translate-y-1 transition-transform duration-300" />
                  Export Ledger
                </Button>
                <Button 
                  variant="outline"
                  onClick={reload}
                  className="h-11 px-6 rounded-xl border-[#E2DDD4] bg-[#FAFAF7] hover:bg-[#F5F0E8] text-[#1A2820] font-bold text-sm shadow-sm transition-all"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh Stream
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-6 lg:px-10 -mt-6 relative z-10 space-y-8">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Logged Events', val: logs.length, icon: Activity, accent: 'bg-[#D4A953]/10 text-[#D4A953] border-[#D4A953]/20' },
            { label: 'Authorized Actions', val: logs.filter(l => ['create', 'approve', 'login'].includes(l.action_type?.toLowerCase() || '')).length, icon: CheckCircle, accent: 'bg-[#1A3A2A]/10 text-[#1A3A2A] border-[#1A3A2A]/20' },
            { label: 'Critical Protocol', val: logs.filter(l => ['delete', 'reject', 'revoke'].includes(l.action_type?.toLowerCase() || '')).length, icon: XCircle, accent: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
            { label: 'Identity Nodes', val: new Set(logs.map(l => l.actor_email)).size, icon: User, accent: 'bg-[#D4A953]/10 text-[#D4A953] border-[#D4A953]/20' },
          ].map((stat, i) => (
            <div key={i} className="bg-white border border-[#E2DDD4] rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden">
               <div className="flex items-center justify-between mb-6">
                 <div className={cn("h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110", stat.accent)}>
                   <stat.icon size={22} className="stroke-[2.25]" />
                 </div>
               </div>
               <div className="space-y-1 font-poppins">
                  <p className="text-4xl font-extrabold text-[#1A2820] tracking-tight">{stat.val}</p>
                  <p className="text-[11px] font-bold text-[#7A8580] uppercase tracking-wider mt-0.5">{stat.label}</p>
               </div>
            </div>
          ))}
        </div>

        {/* Forensic Filter Interface */}
        <Card className="bg-white/80 border border-gray-100 rounded-[48px] p-10 shadow-3xl backdrop-blur-3xl">
           <div className="flex flex-col xl:flex-row gap-8 items-end">
              <div className="flex-1 w-full space-y-3">
                 <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Global Search</Label>
                 <div className="relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
                    <Input
                      placeholder="Trace by action type, actor email, target resource or IP address..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-16 pl-16 rounded-[24px] bg-gray-50 border-gray-100 focus:ring-indigo-500/20 text-gray-900 font-medium shadow-inner"
                    />
                 </div>
              </div>
              <div className="w-full xl:w-72 space-y-3">
                 <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Protocol Action</Label>
                 <Select value={actionFilter || 'all'} onValueChange={(v) => setActionFilter(v === 'all' ? undefined : v)}>
                    <SelectTrigger className="h-16 rounded-[24px] bg-gray-50 border-gray-100 text-gray-900 font-bold">
                       <SelectValue placeholder="Action Protocol" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-gray-200 rounded-2xl text-gray-900">
                       {actionTypes.map(type => <SelectItem key={type.value} value={type.value || 'all'} className="rounded-xl">{type.label}</SelectItem>)}
                    </SelectContent>
                 </Select>
              </div>
              <div className="w-full xl:w-72 space-y-3">
                 <Label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">Resource Target</Label>
                 <Select value={resourceFilter || 'all'} onValueChange={(v) => setResourceFilter(v === 'all' ? undefined : v)}>
                    <SelectTrigger className="h-16 rounded-[24px] bg-gray-50 border-gray-100 text-gray-900 font-bold">
                       <SelectValue placeholder="Resource Node" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-gray-200 rounded-2xl text-gray-900">
                       {resourceTypes.map(type => <SelectItem key={type.value} value={type.value || 'all'} className="rounded-xl">{type.label}</SelectItem>)}
                    </SelectContent>
                 </Select>
              </div>
           </div>
        </Card>

        {/* Immersive Audit Stream */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-6">
             <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                <Terminal className="w-6 h-6 text-indigo-400" />
                Ledger Stream
             </h2>
             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{filteredLogs.length} Entries Recorded</p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {filteredLogs.length === 0 ? (
              <div className="py-32 text-center space-y-6 bg-white/80 rounded-[48px] border-2 border-dashed border-gray-100">
                <div className="h-24 w-24 rounded-[32px] bg-gray-50 flex items-center justify-center mx-auto text-slate-700 shadow-inner">
                  <FileText size={48} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-gray-900">No Forensic Matches</h3>
                  <p className="text-gray-400 max-w-sm mx-auto font-medium">Your search query did not yield any results in the current ledger stream.</p>
                </div>
              </div>
            ) : (
              filteredLogs.map((log) => {
                const config = getActionConfig(log.action_type);
                const ActionIcon = config.icon;
                
                return (
                  <div key={log.id} className="group relative">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-white/10 to-transparent rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Card className="relative bg-white/80 border border-gray-100 rounded-[40px] overflow-hidden backdrop-blur-xl shadow-2xl transition-all group-hover:translate-y-[-2px]">
                      <CardContent className="p-10">
                        <div className="flex flex-col xl:flex-row items-center justify-between gap-12">
                          
                          {/* Time & Actor */}
                          <div className="flex items-center gap-8 flex-1 w-full min-w-0">
                             <div className="flex flex-col items-center justify-center p-4 rounded-3xl bg-gray-50 border border-gray-100 min-w-[100px] shadow-inner">
                                <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                <span className="text-xs font-bold text-gray-900">{new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                             </div>
                             <div className="space-y-3 flex-1 min-w-0">
                                <div className="flex items-center gap-3">
                                   <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
                                      <User size={16} />
                                   </div>
                                   <p className="font-bold text-gray-900 truncate text-lg leading-none">{log.actor_email || log.actor || 'System'}</p>
                                </div>
                                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-400">
                                   <span className="flex items-center gap-2"><Globe size={14} className="text-slate-600" /> IP: {log.ip_address || 'Internal'}</span>
                                   <span className="flex items-center gap-2"><Database size={14} className="text-slate-600" /> Resource: {log.target_table || 'Core System'}</span>
                                </div>
                             </div>
                          </div>

                          {/* Action HUD */}
                          <div className="flex items-center gap-8 w-full xl:w-auto xl:border-l xl:border-gray-100 xl:pl-12">
                             <div className="flex-1 xl:flex-none space-y-2">
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest text-center xl:text-left px-1">Protocol Action</p>
                                <div className={cn(
                                  "flex items-center gap-3 px-5 py-2.5 rounded-full border shadow-lg whitespace-nowrap",
                                  config.bg, config.color, "border-gray-100"
                                )}>
                                   <ActionIcon size={16} />
                                   <span className="text-xs font-black uppercase tracking-[0.1em]">{log.action_type || 'Unknown'}</span>
                                </div>
                             </div>
                             
                             <div className="hidden sm:block space-y-2 max-w-[200px]">
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest px-1">Node Reference</p>
                                <p className="text-[11px] font-mono font-bold text-gray-500 truncate bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                                   {log.target_id || 'Global-Scope'}
                                </p>
                             </div>

                             <Button
                               variant="ghost"
                               className="h-14 w-14 p-0 rounded-2xl text-slate-600 hover:text-gray-900 hover:bg-gray-50 group"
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
