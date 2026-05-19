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
      case 'key': return <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><Key className="h-3 w-3 mr-1 inline" />did:key</Badge>;
      case 'web': return <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><Globe className="h-3 w-3 mr-1 inline" />did:web</Badge>;
      case 'ion': return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><Link2 className="h-3 w-3 mr-1 inline" />did:ion</Badge>;
      case 'ethr': return <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><Fingerprint className="h-3 w-3 mr-1 inline" />did:ethr</Badge>;
      default: return <Badge variant="outline" className="text-[10px] font-semibold">{method}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 min-h-[60vh] bg-gray-50">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="w-14 h-14 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Fingerprint className="w-5 h-5 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <p className="text-gray-500 font-poppins font-semibold tracking-wider text-[11px] uppercase animate-pulse">
            Resolving Decentralized Identifiers...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12 space-y-8 font-poppins">
      
      {/* DID Index Header */}
      <div className="relative overflow-hidden rounded-b-[32px] bg-white border-b border-gray-200 pt-12 pb-14 px-6 lg:px-10 shadow-lg">
        <div className="max-w-[1280px] mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
              <Fingerprint className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-[10px] font-semibold text-indigo-300 uppercase tracking-wider">Global DID Index</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">
              Identity <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-400">Endpoints</span>
            </h1>
            <p className="text-gray-500 text-sm font-normal leading-relaxed max-w-xl">
              Cryptographic directory of Decentralized Identifiers (DIDs). Manage institutional endpoints, resolution protocols, and anchor points.
            </p>
          </div>
          <Button 
            onClick={() => setIsCreateOpen(true)}
            className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
          >
            <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" />
            Generate DID
          </Button>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-8">
        
        {/* DID Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Indexed DIDs', val: dids.length, icon: Fingerprint, color: 'indigo' },
            { label: 'Published', val: dids.filter((d: DID) => d.is_published).length, icon: Activity, color: 'emerald' },
            { label: 'did:key', val: dids.filter((d: DID) => d.method === 'key').length, icon: Key, color: 'amber' },
            { label: 'did:web', val: dids.filter((d: DID) => d.method === 'web').length, icon: Globe, color: 'cyan' },
          ].map((stat, i) => (
            <div key={i} className="p-5 rounded-xl bg-white border border-gray-100 hover:border-gray-200 transition-all shadow-sm">
               <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.val}</p>
               </div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          <div className="flex-1 w-full relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 w-4 h-4" />
            <Input
              placeholder="Search by DID URI, Owner..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              className="h-11 pl-11 rounded-xl bg-white border-gray-100 focus:ring-indigo-500/20 text-gray-900 text-sm"
            />
          </div>
          <Button 
            variant="outline" 
            onClick={() => setPage(1)}
            className="h-11 px-6 rounded-xl border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 font-semibold text-sm"
          >
             <RefreshCw className="w-4 h-4 mr-2" />
             Reload
          </Button>
        </div>

        {/* DID List */}
        <div className="grid grid-cols-1 gap-4">
          {dids.length === 0 ? (
            <div className="py-20 text-center space-y-4 bg-white/80 rounded-2xl border-2 border-dashed border-gray-100">
              <div className="h-16 w-16 rounded-xl bg-gray-50 flex items-center justify-center mx-auto text-slate-700">
                <Fingerprint size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-gray-900">Endpoints Not Found</h3>
                <p className="text-gray-400 text-sm max-w-sm mx-auto font-normal">No decentralized identifiers matched your search query in the current ledger state.</p>
              </div>
            </div>
          ) : (
            dids.map((did: DID) => (
              <div key={did.id} className="group">
                <Card className="bg-white/80 border border-gray-100 rounded-2xl shadow-sm transition-all group-hover:translate-y-[-1px]">
                  <CardContent className="p-5">
                    <div className="flex flex-col xl:flex-row items-center justify-between gap-6">
                      <div className="flex flex-col md:flex-row items-center gap-5 flex-1 w-full min-w-0">
                         <div className="h-14 w-14 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 flex-shrink-0">
                            <Fingerprint size={24} />
                         </div>
                         <div className="space-y-2 flex-1 text-center md:text-left min-w-0">
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                               <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 min-w-0 max-w-full">
                                  <span className="font-mono text-xs text-indigo-300 truncate">{did.did_string}</span>
                                  <button onClick={() => handleCopyDID(did.did_string)} className="text-gray-400 hover:text-gray-900 transition-colors flex-shrink-0">
                                     <Copy size={14} />
                                  </button>
                               </div>
                               {getMethodBadge(did.method)}
                               {did.is_published && (
                                 <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider">
                                   <Verified className="h-3 w-3 mr-1 inline" />Published
                                 </Badge>
                               )}
                            </div>
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-gray-500 font-normal">
                               <span className="flex items-center gap-1.5">
                                  <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                                  Org: {did.owner_organization || '—'}
                               </span>
                               <span className="flex items-center gap-1.5">
                                  <User className="w-3.5 h-3.5 text-indigo-400" />
                                  Owner: {did.owner_user || 'System'}
                               </span>
                               <span className="flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                                  {did.created_at ? new Date(did.created_at).toLocaleDateString() : '—'}
                               </span>
                            </div>
                         </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0 w-full xl:w-auto border-t xl:border-t-0 pt-4 xl:pt-0 border-gray-100">
                        <Button
                          variant="outline"
                          className="flex-1 xl:flex-none h-10 px-5 rounded-xl border-gray-100 bg-gray-50 hover:bg-gray-100 text-gray-900 font-semibold text-xs"
                          onClick={() => handleExport(did.did_string)}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Resolve
                        </Button>
                        <Button
                          variant="outline"
                          className="h-10 w-10 p-0 rounded-xl border border-gray-100 bg-gray-50 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30"
                          onClick={() => { setSelectedDID(did); setIsDeleteOpen(true); }}
                        >
                          <Trash2 size={16} />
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
        <DialogContent className="max-w-sm bg-white border border-gray-200 rounded-2xl overflow-hidden p-0 font-poppins">
          <div className="bg-indigo-600 p-5 text-gray-900">
             <DialogHeader>
                <DialogTitle className="text-lg font-bold tracking-tight">Generate DID</DialogTitle>
                <DialogDescription className="text-indigo-100/70 text-xs font-normal">Anchor a new decentralized identifier to the trust framework.</DialogDescription>
             </DialogHeader>
          </div>
          <div className="p-5 space-y-6">
            <div className="space-y-3">
              <Label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-1">Cryptographic Method</Label>
              <div className="grid grid-cols-2 gap-3">
                {(['key', 'web'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setNewDID({ ...newDID, method })}
                    className={cn(
                      "p-4 rounded-xl border-2 transition-all group flex flex-col items-center gap-2",
                      newDID.method === method
                        ? 'border-indigo-500 bg-indigo-500/10'
                        : 'border-gray-100 bg-gray-50 hover:border-gray-200'
                    )}
                  >
                    <div className={cn(
                      "h-9 w-9 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110",
                      method === 'key' ? 'text-indigo-400 bg-indigo-500/10' : 'text-emerald-400 bg-emerald-500/10'
                    )}>
                       {method === 'key' ? <Key size={18} /> : <Globe size={18} />}
                    </div>
                    <div className="text-xs font-semibold text-gray-900 uppercase tracking-wider">did:{method}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsCreateOpen(false)} className="flex-1 h-11 rounded-xl border-gray-100 bg-gray-50 text-gray-900 font-semibold text-xs">Cancel</Button>
              <Button 
                onClick={handleCreate} 
                disabled={createHolderDIDMutation.isPending} 
                className="flex-1 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-semibold text-xs shadow-md shadow-indigo-600/20"
              >
                {createHolderDIDMutation.isPending ? 'Anchoring...' : 'Generate Node'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete DID Dialog */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent className="bg-white border border-gray-200 rounded-2xl text-gray-900 font-poppins p-0 overflow-hidden">
          <div className="bg-rose-600 p-5 text-gray-900">
             <AlertDialogHeader>
                <AlertDialogTitle className="text-lg font-bold">DID Revocation</AlertDialogTitle>
                <AlertDialogDescription className="text-rose-100/70 text-xs font-normal">
                  Permanently purging the following endpoint from the active ledger.
                </AlertDialogDescription>
             </AlertDialogHeader>
          </div>
          <div className="p-5 space-y-4">
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 font-mono text-xs text-indigo-300 break-all">
               {selectedDID?.did_string}
            </div>
            <div className="flex gap-3">
              <AlertDialogCancel className="flex-1 h-11 rounded-xl border-gray-100 bg-gray-50 text-gray-900 hover:bg-gray-100 font-semibold text-xs">Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDelete} 
                className="flex-1 h-11 rounded-xl bg-rose-600 hover:bg-rose-500 text-gray-900 font-semibold text-xs border-0 shadow-md shadow-rose-600/20"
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