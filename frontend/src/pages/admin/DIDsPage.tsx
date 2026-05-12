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
import { Search, RefreshCw, Copy, Download, Trash2, Plus, Fingerprint, Globe, Key, Link2 } from 'lucide-react';
import { useDIDs, useCreateDID, useDeleteDID, useExportDID } from '@/modules/admin/features/dids/dids.hook';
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
  const createDIDMutation = useCreateDID();
  const deleteDIDMutation = useDeleteDID();
  const exportDIDMutation = useExportDID();

  const dids = Array.isArray(didsData) ? didsData : didsData?.results || [];

  const handleCreate = async () => {
    try {
      await createDIDMutation.mutateAsync(newDID);
      setIsCreateOpen(false);
      setNewDID({ method: 'key' });
    } catch {}
  };

  const handleDelete = async () => {
    if (!selectedDID) return;
    try {
      await deleteDIDMutation.mutateAsync(selectedDID.id);
      setIsDeleteOpen(false);
      setSelectedDID(null);
    } catch {}
  };

  const handleExport = async (id: string) => {
    try { await exportDIDMutation.mutateAsync(id); } catch {}
  };

  const handleCopyDID = (didString: string) => {
    navigator.clipboard.writeText(didString);
    toast.success('DID copied to clipboard');
  };

  const getMethodBadge = (method: string) => {
    switch (method) {
      case 'key': return <Badge className="bg-indigo-100 text-indigo-700"><Key className="h-3 w-3 mr-1" />did:key</Badge>;
      case 'web': return <Badge className="bg-emerald-100 text-emerald-700"><Globe className="h-3 w-3 mr-1" />did:web</Badge>;
      case 'ion': return <Badge className="bg-amber-100 text-amber-700"><Link2 className="h-3 w-3 mr-1" />did:ion</Badge>;
      case 'ethr': return <Badge className="bg-cyan-100 text-cyan-700"><Fingerprint className="h-3 w-3 mr-1" />did:ethr</Badge>;
      default: return <Badge variant="outline">{method}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Fingerprint className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">DIDs Management</h1>
                <p className="text-sm text-slate-600">View and manage Decentralized Identifiers</p>
              </div>
            </div>
            <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setIsCreateOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create DID
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1 flex gap-2">
              <Input
                placeholder="Search by DID string or holder..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                className="max-w-md"
              />
              <Button variant="outline" size="sm"><Search className="w-4 h-4" /></Button>
            </div>
            <Button variant="outline" size="sm" onClick={() => setPage(1)}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? <Loader /> : dids.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Fingerprint className="h-10 w-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">No DIDs Found</h3>
            <p className="text-slate-500 mb-6">
              {searchQuery ? 'No DIDs match your search.' : 'No DIDs have been created yet.'}
            </p>
            {!searchQuery && (
              <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={() => setIsCreateOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create First DID
              </Button>
            )}
          </div>
        ) : (
          <Card className="border-0 shadow-lg">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Fingerprint className="w-5 h-5 text-indigo-600" />
                DIDs ({dids.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">DID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Method</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Holder</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Wallet</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-slate-600 uppercase">Primary</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-slate-600 uppercase">Active</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Created</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-slate-600 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {dids.map((did: DID) => (
                      <tr key={did.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm text-slate-900 truncate max-w-[200px]" title={did.did}>
                              {did.did}
                            </span>
                            <button onClick={() => handleCopyDID(did.did)} className="text-slate-400 hover:text-indigo-600">
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4">{getMethodBadge(did.method)}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{did.holder || '-'}</td>
                        <td className="px-6 py-4 text-sm text-slate-600">{did.wallet_name || '-'}</td>
                        <td className="px-6 py-4 text-center">
                          {did.is_primary ? (
                            <Badge className="bg-emerald-100 text-emerald-700">Yes</Badge>
                          ) : (
                            <Badge variant="outline">No</Badge>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {did.is_active ? (
                            <Badge className="bg-emerald-100 text-emerald-700">Active</Badge>
                          ) : (
                            <Badge variant="secondary">Inactive</Badge>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {did.created_at ? new Date(did.created_at).toLocaleDateString() : '-'}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleExport(did.id)} title="Export DID">
                              <Download className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-red-600 hover:text-red-700"
                              onClick={() => { setSelectedDID(did); setIsDeleteOpen(true); }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Create DID Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Fingerprint className="w-5 h-5 text-indigo-600" />Create DID</DialogTitle>
            <DialogDescription>Create a new Decentralized Identifier</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>DID Method</Label>
              <div className="grid grid-cols-2 gap-3">
                {(['key', 'web'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setNewDID({ ...newDID, method })}
                    className={cn(
                      "p-4 border-2 rounded-lg text-center transition-all",
                      newDID.method === method
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-200 hover:border-slate-300'
                    )}
                  >
                    {method === 'key' ? <Key className="h-6 w-6 mx-auto mb-2 text-indigo-500" /> : <Globe className="h-6 w-6 mx-auto mb-2 text-emerald-500" />}
                    <div className="text-sm font-medium">did:{method}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={createDIDMutation.isPending} className="bg-indigo-600 hover:bg-indigo-700">
              {createDIDMutation.isPending ? 'Creating...' : 'Create DID'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete DID</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this DID? This action cannot be undone.
              {selectedDID && <p className="font-mono text-sm mt-2 text-slate-700">{selectedDID.did}</p>}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <DialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </DialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}