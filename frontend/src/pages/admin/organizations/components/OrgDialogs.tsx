import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertTriangle, XCircle } from 'lucide-react';

export function RejectDialog({
  isOpen,
  onClose,
  onConfirm,
  orgName,
  reason,
  setReason,
  isProcessing,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  orgName: string;
  reason: string;
  setReason: (v: string) => void;
  isProcessing: boolean;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] sm:max-w-[600px] p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
        <div className="bg-red-500 p-6 text-gray-900 relative">
          <div className="absolute top-0 right-0 p-6 opacity-20">
            <XCircle className="w-16 h-16" />
          </div>
          <DialogTitle className="text-2xl font-black uppercase mb-2">Decline Application</DialogTitle>
          <p className="text-red-100 font-bold text-sm">Target: {orgName}</p>
        </div>
        <div className="p-6 bg-white">
          <Label className="mb-4 block text-[10px] font-black text-gray-500 uppercase tracking-widest">
            Formal Rejection Reason
          </Label>
          <Textarea
            placeholder="Document reason for rejection..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={5}
            className="resize-none focus:ring-red-500 border-slate-200 rounded-xl p-4 text-sm mb-6"
          />
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="h-12 flex-1 rounded-xl font-black border-slate-200 text-slate-600 hover:bg-slate-50 text-sm"
              onClick={onClose}
              disabled={isProcessing}
            >
              Abort
            </Button>
            <Button
              variant="destructive"
              className="h-12 flex-1 bg-red-600 hover:bg-red-700 text-gray-900 font-black rounded-xl shadow-xl shadow-red-200 text-sm"
              onClick={onConfirm}
              disabled={isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Confirm Rejection'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function SuspendDialog({
  isOpen,
  onClose,
  onConfirm,
  orgName,
  reason,
  setReason,
  isProcessing,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  orgName: string;
  reason: string;
  setReason: (v: string) => void;
  isProcessing: boolean;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] sm:max-w-[600px] p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
        <div className="bg-white border-b-2 border-slate-200 p-6 text-slate-900 relative">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <AlertTriangle className="w-16 h-16 text-amber-500" />
          </div>
          <DialogTitle className="text-2xl font-black uppercase mb-2">Suspend Operation</DialogTitle>
          <p className="text-slate-600 font-bold text-sm">Target: {orgName}</p>
        </div>
        <div className="p-6 bg-white">
          <Label className="mb-4 block text-[10px] font-black text-gray-500 uppercase tracking-widest">
            Suspension Log Entry
          </Label>
          <Textarea
            placeholder="Document the cause for suspension..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={5}
            className="resize-none focus:ring-slate-900 border-slate-200 rounded-xl p-4 text-sm mb-6"
          />
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="h-12 flex-1 rounded-xl font-black border-slate-200 text-slate-600 hover:bg-slate-50 text-sm"
              onClick={onClose}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="h-12 flex-1 bg-red-600 hover:bg-red-700 text-gray-900 font-black rounded-xl shadow-xl shadow-red-200 text-sm"
              onClick={onConfirm}
              disabled={isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Enforce Suspension'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
