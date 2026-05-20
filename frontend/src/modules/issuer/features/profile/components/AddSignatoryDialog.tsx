import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useAddSignatory } from '../issuer-profile.hook';

interface AddSignatoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddSignatoryDialog({ open, onOpenChange }: AddSignatoryDialogProps) {
  const [form, setForm] = useState({
    name: '',
    title: '',
    signature_url: '',
    is_primary: false,
  });

  const addSignatory = useAddSignatory();

  const handleSubmit = async () => {
    if (!form.name || !form.title || !form.signature_url) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      await addSignatory.mutateAsync(form);
      toast.success('Signatory added');
      setForm({ name: '', title: '', signature_url: '', is_primary: false });
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to add signatory');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-lg">
        <DialogHeader>
          <DialogTitle>Add Signatory</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Name</label>
            <Input
              placeholder="Full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Title</label>
            <Input
              placeholder="e.g., Director, Dean"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="rounded-lg"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Signature URL</label>
            <Input
              type="url"
              placeholder="https://example.com/signature.png"
              value={form.signature_url}
              onChange={(e) => setForm({ ...form, signature_url: e.target.value })}
              className="rounded-lg"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_primary}
              onChange={(e) => setForm({ ...form, is_primary: e.target.checked })}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm font-medium text-slate-700">Set as primary signatory</span>
          </label>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-lg">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={addSignatory.isPending}
            className="bg-violet-600 hover:bg-violet-700 text-gray-900 rounded-lg"
          >
            {addSignatory.isPending ? 'Adding...' : 'Add Signatory'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
