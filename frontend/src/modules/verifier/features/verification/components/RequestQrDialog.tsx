import React, { useEffect, useState } from 'react';
import { verifyApi } from '@/modules/verifier/features/verify/verify.api';
import { Button } from '@/components/ui/button';
import { Copy, Download, X } from 'lucide-react';
import { toast } from 'sonner';

interface RequestQrDialogProps {
  requestId: string;
  requestCode?: string;
  onClose: () => void;
}

export function RequestQrDialog({ requestId, requestCode, onClose }: RequestQrDialogProps) {
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await verifyApi.getQrCode(requestId);
        if (cancelled) return;
        setQrUrl(data.qr_data_url || data.qr_data || null);
        setShareUrl(
          data.verification_url ||
            `${window.location.origin}/holder/share/${requestId}`
        );
      } catch {
        if (!cancelled) {
          setShareUrl(`${window.location.origin}/holder/share/${requestId}`);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [requestId]);

  const copyLink = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    toast.success('Link copied to clipboard');
  };

  const downloadQr = async () => {
    try {
      const blob = await verifyApi.downloadQrCode(requestId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `verification-request-${requestCode || requestId}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Could not download QR image');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div
        role="dialog"
        aria-labelledby="qr-dialog-title"
        className="bg-white border border-[#E2DDD4] rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="qr-dialog-title" className="text-lg font-bold text-[#1A2820]">
              Request created
            </h2>
            <p className="text-sm text-[#7A8580] mt-1">
              Share this QR or link with the holder so they can present the required credentials.
            </p>
            {requestCode && (
              <p className="text-xs font-mono text-[#D4A953] mt-2">Code: {requestCode}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#FAFAF7] text-[#7A8580]"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <div className="h-48 flex items-center justify-center text-[#7A8580] text-sm">Loading QR…</div>
        ) : qrUrl ? (
          <div className="flex justify-center p-4 bg-[#FAFAF7] rounded-xl border border-[#E2DDD4]">
            <img src={qrUrl} alt="Verification request QR code" className="w-48 h-48" />
          </div>
        ) : (
          <p className="text-sm text-[#7A8580] text-center py-8">QR preview unavailable. Use the share link below.</p>
        )}

        {shareUrl && (
          <p className="text-xs text-[#7A8580] break-all bg-[#FAFAF7] p-3 rounded-lg border border-[#E2DDD4]">
            {shareUrl}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1 border-[#E2DDD4]"
            onClick={copyLink}
            disabled={!shareUrl}
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy link
          </Button>
          <Button
            type="button"
            className="flex-1 bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold"
            onClick={downloadQr}
          >
            <Download className="w-4 h-4 mr-2" />
            Download QR
          </Button>
        </div>
        <Button type="button" variant="ghost" className="w-full" onClick={onClose}>
          Done
        </Button>
      </div>
    </div>
  );
}
