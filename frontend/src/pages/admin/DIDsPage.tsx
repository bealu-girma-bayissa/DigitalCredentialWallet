import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { 
  Search, 
  RefreshCw, 
  Copy, 
  Download, 
  Trash2, 
  Plus, 
  Fingerprint, 
  Globe, 
  Key, 
  Link2,
  Shield,
  Activity,
  Layers,
  Zap,
  Cpu,
  Verified,
  Lock,
  Smartphone,
  ExternalLink,
  ChevronRight,
  MoreVertical,
  Terminal,
  History,
  Database,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Building2,
  User,
} from 'lucide-react';
import { useDIDs, useCreateHolderDID, useDeleteDID, useExportDID } from '@/modules/admin/features/dids/dids.hook';
import { DID, DIDCreatePayload } from '@/modules/admin/features/dids/dids.types';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import { cn } from '@/shared/utils/cn';

export function AdminDIDsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDID, setSelectedDID] = useState<DID | null>(null);
  const [newDID, setNewDID] = useState<DIDCreatePayload>({ method: 'key' });

  const { data: didsData, isLoading } = useDIDs(page, searchQuery || undefined);
  const createHolderDIDMutation = useCreateHolderDID();
  const deleteDIDMutation = useDeleteDID();
  const exportDIDMutation = useExportDID();

  const dids = Array.isArray(didsData) ? didsData : didsData?.results || [];

  const handleCreate = async () => {
    try {
      await createHolderDIDMutation.mutateAsync(newDID.method || 'key');
      setIsCreateOpen(false);
      setNewDID({ method: 'key' });
      toast.success('Decentralized Identity generated');
    } catch {}
  };

  const handleDelete = async () => {
    if (!selectedDID) return;
    try {
      await deleteDIDMutation.mutateAsync(selectedDID.did_string);
      setIsDeleteOpen(false);
      setSelectedDID(null);
      toast.success('DID record purged from ledger');
    } catch {}
  };

  const handleExport = async (didString: string) => {
    try { 
      await exportDIDMutation.mutateAsync(didString); 
      toast.success('DID document exported');
    } catch {}
  };

  const handleCopyDID = (didString: string) => {
    navigator.clipboard.writeText(didString);
    toast.success('DID URI copied to clipboard');
  };

  const getMethodBadge = (method: string) => {
    switch (method) {
      case 'key': return <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 font-black text-[9px] uppercase tracking-widest"><Key className="h-3 w-3 mr-1" />did:key</Badge>;
      case 'web': return <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-3 py-1 font-black text-[9px] uppercase tracking-widest"><Globe className="h-3 w-3 mr-1" />did:web</Badge>;
      case 'ion': return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 px-3 py-1 font-black text-[9px] uppercase tracking-widest"><Link2 className="h-3 w-3 mr-1" />did:ion</Badge>;
      case 'ethr': return <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 px-3 py-1 font-black text-[9px] uppercase tracking-widest"><Fingerprint className="h-3 w-3 mr-1" />did:ethr</Badge>;
      default: return <Badge variant="outline" className="text-[9px] font-black">{method}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-[70vh] bg-gray-50">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Fingerprint className="w-8 h-8 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <p className="text-gray-500 font-poppins font-bold tracking-widest text-xs uppercase animate-pulse">
            Resolving Decentralized Identifiers...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-32 space-y-12 font-poppins">
      
      {/* DID Index Header */}
      <div className="relative group">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-indigo-500/10 rounded-[60px] blur-3xl opacity-50 transition-opacity duration-1000" />
        
        <div className="relative overflow-hidden rounded-b-[64px] bg-white border-b border-gray-200 pt-20 pb-28 px-10 lg:px-16 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none rotate-12">
             <Layers size={400} className="text-indigo-400" />
          </div>
          
          <div className="max-w-[1500px] mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-12">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 shadow-inner">
                <Fingerprint className="w-4 h-4 text-indigo-400" />
                <span className="text-[10px] font-black text-indigo-300 uppercase tracking-widest">Global DID Index</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 tracking-tight leading-[1.1]">
                Identity <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-400">Endpoints.</span>
              </h1>
              <p className="text-gray-500 text-xl font-medium leading-relaxed max-w-2xl">
                Cryptographic directory of Decentralized Identifiers (DIDs). 
                Manage institutional endpoints, resolution protocols, and anchor points.
              </p>
            </div>
            <Button 
              onClick={() => setIsCreateOpen(true)}
              className="h-16 px-10 rounded-[24px] bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold text-lg shadow-2xl shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
            >
              <Plus className="w-6 h-6 mr-3 group-hover:rotate-90 transition-transform duration-300" />
              Generate DID
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-10 lg:px-16 space-y-12">
        
        {/* DID Intelligence Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Indexed DIDs', val: dids.length, icon: Fingerprint, color: 'indigo' },
            { label: 'Published Endpoints', val: dids.filter((d: DID) => d.is_published).length, icon: Activity, color: 'emerald' },
            { label: 'did:key Protocol', val: dids.filter((d: DID) => d.method === 'key').length, icon: Key, color: 'amber' },
            { label: 'did:web Protocol', val: dids.filter((d: DID) => d.method === 'web').length, icon: Globe, color: 'cyan' },
          ].map((stat, i) => (
            <div key={i} className="relative group p-8 rounded-[40px] bg-white border border-gray-100 hover:border-gray-200 transition-all shadow-inner overflow-hidden">
               <div className={cn(
                 "absolute top-0 right-0 p-8 opacity-5 pointer-events-none translate-x-4 translate-y-[-4px]",
                 stat.color === 'indigo' && "text-indigo-400",
                 stat.color === 'emerald' && "text-emerald-400",
                 stat.color === 'amber' && "text-amber-400",
                 stat.color === 'cyan' && "text-cyan-400"
               )}>
                  <stat.icon size={80} />
               </div>
               <div className="relative z-10 space-y-2">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-4xl font-bold text-gray-900">{stat.val}</p>
               </div>
            </div>
          ))}
        </div>

        {/* Search & Action HUD */}
        <div className="flex flex-col lg:flex-row gap-6 items-center">
          <div className="flex-1 w-full relative group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 transition-colors w-5 h-5" />
            <Input
              placeholder="Scan ledger by DID URI, Owner identifier..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              className="h-16 pl-16 rounded-[24px] bg-white border-gray-100 focus:ring-indigo-500/20 text-gray-900 font-medium"
            />
          </div>
          <Button 
            variant="outline" 
            onClick={() => setPage(1)}
            className="h-16 px-8 rounded-[24px] border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold backdrop-blur-xl transition-all"
          >
             <RefreshCw className="w-5 h-5 mr-3" />
             Reload Ledger
          </Button>
        </div>

        {/* DID Feed */}
        <div className="grid grid-cols-1 gap-6">
          {dids.length === 0 ? (
            <div className="py-32 text-center space-y-6 bg-white/80 rounded-[48px] border-2 border-dashed border-gray-100">
              <div className="h-24 w-24 rounded-[32px] bg-gray-50 flex items-center justify-center mx-auto text-slate-700 shadow-inner">
                <Fingerprint size={48} />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-gray-900">Endpoints Not Found</h3>
                <p className="text-gray-400 max-w-sm mx-auto font-medium">No decentralized identifiers matched your search query in the current ledger state.</p>
              </div>
            </div>
          ) : (
            dids.map((did: DID) => (
              <div key={did.id} className="group relative">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-white/10 to-transparent rounded-[40px] opacity-0 group-hover:opacity-100 transition-opacity" />
                <Card className="relative bg-white/80 border border-gray-100 rounded-[40px] overflow-hidden backdrop-blur-xl shadow-2xl transition-all group-hover:translate-y-[-2px]">
                  <CardContent className="p-10">
                    <div className="flex flex-col xl:flex-row items-center justify-between gap-12">
                      
                      {/* DID Info Block */}
                      <div className="flex flex-col md:flex-row items-center gap-10 flex-1 w-full min-w-0">
                         <div className="h-24 w-24 rounded-[32px] bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 group-hover:scale-110 group-hover:rotate-3 shadow-inner transition-all flex-shrink-0">
                            <Fingerprint size={40} />
                         </div>
                         <div className="space-y-4 flex-1 text-center md:text-left min-w-0">
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                               <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-2xl border border-gray-100 min-w-0 max-w-full">
                                  <span className="font-mono text-sm text-indigo-300 truncate">{did.did_string}</span>
                                  <button onClick={() => handleCopyDID(did.did_string)} className="text-gray-400 hover:text-gray-900 transition-colors">
                                     <Copy size={16} />
                                  </button>
                               </div>
                               {getMethodBadge(did.method)}
                               {did.is_published && (
                                 <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-3 py-1 font-black text-[9px] uppercase tracking-widest">
                                   <Verified className="h-3 w-3 mr-1" />Published
                                 </Badge>
                               )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                               <div className="flex items-center justify-center md:justify-start gap-3 text-gray-500 font-medium">
                                  <Building2 className="w-4 h-4 text-indigo-400" />
                                  <span className="truncate">Org: {did.owner_organization || '—'}</span>
                               </div>
                               <div className="flex items-center justify-center md:justify-start gap-3 text-gray-500 font-medium">
                                  <User className="w-4 h-4 text-indigo-400" />
                                  <span className="truncate">Owner: {did.owner_user || 'System'}</span>
                               </div>
                               <div className="flex items-center justify-center md:justify-start gap-3 text-gray-500 font-medium">
                                  <Calendar className="w-4 h-4 text-indigo-400" />
                                  <span className="truncate">Created: {did.created_at ? new Date(did.created_at).toLocaleDateString() : '—'}</span>
                               </div>
                            </div>
                         </div>
                      </div>

                      {/* DID Actions HUD */}
                      <div className="flex items-center gap-4 flex-shrink-0 w-full xl:w-auto border-t xl:border-t-0 pt-8 xl:pt-0 border-gray-100">
                        <Button
                          variant="outline"
                          className="flex-1 xl:flex-none h-14 px-8 rounded-2xl border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold transition-all"
                          onClick={() => handleExport(did.did_string)}
                        >
                          <Download className="w-5 h-5 mr-3" />
                          Resolve Document
                        </Button>
                        <Button
                          variant="outline"
                          className="h-14 w-14 p-0 rounded-2xl border border-gray-100 bg-gray-50 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30 transition-all"
                          onClick={() => { setSelectedDID(did); setIsDeleteOpen(true); }}
                        >
                          <Trash2 size={20} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create DID Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md bg-white border border-gray-200 rounded-[40px] shadow-3xl backdrop-blur-3xl overflow-hidden p-0 font-poppins">
          <div className="bg-indigo-600 p-8 text-gray-900 relative">
             <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
                <ShieldCheck size={80} />
             </div>
             <DialogHeader className="relative z-10">
                <DialogTitle className="text-2xl font-bold tracking-tight">Generate DID</DialogTitle>
                <DialogDescription className="text-indigo-100/70 font-medium">Anchor a new decentralized identifier to the trust framework.</DialogDescription>
             </DialogHeader>
          </div>
          <div className="p-8 space-y-8">
            <div className="space-y-4">
              <Label className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-1">Cryptographic Method</Label>
              <div className="grid grid-cols-2 gap-4">
                {(['key', 'web'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setNewDID({ ...newDID, method })}
                    className={cn(
                      "p-6 rounded-3xl border-2 transition-all group flex flex-col items-center gap-3",
                      newDID.method === method
                        ? 'border-indigo-500 bg-indigo-500/10'
                        : 'border-gray-100 bg-gray-50 hover:border-gray-200'
                    )}
                  >
                    <div className={cn(
                      "h-12 w-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110",
                      method === 'key' ? 'text-indigo-400 bg-indigo-500/10' : 'text-emerald-400 bg-emerald-500/10'
                    )}>
                       {method === 'key' ? <Key size={24} /> : <Globe size={24} />}
                    </div>
                    <div className="text-sm font-bold text-gray-900 uppercase tracking-widest">did:{method}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setIsCreateOpen(false)} className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 text-gray-900 font-bold">Cancel</Button>
              <Button 
                onClick={handleCreate} 
                disabled={createHolderDIDMutation.isPending} 
                className="flex-1 h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-bold shadow-lg shadow-indigo-600/20"
              >
                {createHolderDIDMutation.isPending ? 'Anchoring...' : 'Generate Node'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete DID Dialog */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent className="bg-white border border-gray-200 rounded-[40px] shadow-3xl text-gray-900 font-poppins p-0 overflow-hidden">
          <div className="bg-rose-600 p-8 text-gray-900">
             <AlertDialogHeader>
                <AlertDialogTitle className="text-2xl font-bold">DID Revocation</AlertDialogTitle>
                <AlertDialogDescription className="text-rose-100/70 font-medium">
                  Protocol: Permanently purging the following endpoint from the active ledger.
                </AlertDialogDescription>
             </AlertDialogHeader>
          </div>
          <div className="p-8 space-y-6">
            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 font-mono text-xs text-indigo-300 break-all shadow-inner">
               {selectedDID?.did_string}
            </div>
            <div className="flex gap-4">
              <AlertDialogCancel className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 text-gray-900 hover:bg-gray-100 font-bold">Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDelete} 
                className="flex-1 h-14 rounded-2xl bg-rose-600 hover:bg-rose-500 text-gray-900 font-bold border-0 shadow-lg shadow-rose-600/20"
              >
                Purge Endpoint
              </AlertDialogAction>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}