import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Users, Plus, Trash2, Star, Edit2 } from 'lucide-react';
import { useDeleteSignatory, useSetPrimarySignatory, useUpdateSignatory } from '../issuer-profile.hook';
import type { Signatory } from '../issuer-profile.api';

interface SignatoryListProps {
  signatories: Signatory[];
  onAdd?: () => void;
}

export function SignatoryList({ signatories, onAdd }: SignatoryListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Signatory>>({});
  const deleteSignatory = useDeleteSignatory();
  const setPrimary = useSetPrimarySignatory();
  const updateSignatory = useUpdateSignatory();

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this signatory?')) return;
    try {
      await deleteSignatory.mutateAsync(id);
      toast.success('Signatory deleted');
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete');
    }
  };

  const handleSetPrimary = async (id: string) => {
    try {
      await setPrimary.mutateAsync(id);
      toast.success('Primary signatory updated');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update');
    }
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    try {
      await updateSignatory.mutateAsync({ id: editingId, data: editForm });
      toast.success('Signatory updated');
      setEditingId(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update');
    }
  };

  return (
    <>
      <Card className="border-0 shadow-lg">
        <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-violet-600" />
            <CardTitle className="text-lg font-bold text-slate-800">
              Signatories ({signatories.length})
            </CardTitle>
          </div>
          <Button
            size="sm"
            onClick={onAdd}
            className="bg-violet-600 hover:bg-violet-700 text-gray-900 rounded-lg gap-1"
          >
            <Plus className="w-4 h-4" />
            Add
          </Button>
        </CardHeader>
        <CardContent className="p-6">
          {signatories.length === 0 ? (
            <p className="text-center text-gray-400 py-8">No signatories added yet</p>
          ) : (
            <div className="space-y-3">
              {signatories.map((sig) => (
                <div
                  key={sig.id}
                  className="flex items-start justify-between p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-slate-800">{sig.name}</p>
                      {sig.is_primary && (
                        <Badge className="bg-amber-100 text-amber-700 border-0 flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          Primary
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-slate-600">{sig.title}</p>
                    {sig.signature_url && (
                      <img
                        src={sig.signature_url}
                        alt="Signature"
                        className="h-8 mt-2 rounded"
                      />
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    {!sig.is_primary && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleSetPrimary(sig.id)}
                        className="rounded-lg"
                      >
                        <Star className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(sig.id);
                        setEditForm(sig);
                      }}
                      className="rounded-lg"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(sig.id)}
                      className="rounded-lg text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editingId} onOpenChange={(open) => !open && setEditingId(null)}>
        <DialogContent className="rounded-lg">
          <DialogHeader>
            <DialogTitle>Edit Signatory</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-2 block">Name</label>
              <Input
                value={editForm.name || ''}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="rounded-lg"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-2 block">Title</label>
              <Input
                value={editForm.title || ''}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                className="rounded-lg"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-2 block">Signature URL</label>
              <Input
                type="url"
                value={editForm.signature_url || ''}
                onChange={(e) => setEditForm({ ...editForm, signature_url: e.target.value })}
                className="rounded-lg"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingId(null)} className="rounded-lg">
              Cancel
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={updateSignatory.isPending}
              className="bg-violet-600 hover:bg-violet-700 text-gray-900 rounded-lg"
            >
              {updateSignatory.isPending ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
