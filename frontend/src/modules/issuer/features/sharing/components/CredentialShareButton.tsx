/**
 * Credential Share Button for Issuer Portal
 * Allows issuers to enable/disable sharing for credentials
 */

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Share2, Copy, Download, QrCode } from 'lucide-react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogFooter,
} from '@/components/ui/dialog';
import { useIssuerSharing } from '../sharing.hook';

interface CredentialShareButtonProps {
  credentialId: string;
  isShared?: boolean;
  onShareChange?: (isShared: boolean) => void;
}

export const CredentialShareButton: React.FC<CredentialShareButtonProps> = ({
  credentialId,
  isShared = false,
  onShareChange,
}) => {
  const { enableSharing, disableSharing, getShareLink, loading, shareData } = useIssuerSharing();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      await enableSharing(credentialId);
      onShareChange?.(true);
    } catch (err) {
      // Error is handled by the hook
    }
  };

  const handleUnshare = async () => {
    try {
      await disableSharing(credentialId);
      onShareChange?.(false);
      setOpen(false);
    } catch (err) {
      // Error is handled by the hook
    }
  };

  const handleCopyLink = () => {
    if (shareData?.share_url) {
      navigator.clipboard.writeText(shareData.share_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownloadQR = () => {
    if (shareData?.qr_code) {
      const link = document.createElement('a');
      link.href = shareData.qr_code;
      link.download = `credential-qr-${credentialId}.png`;
      link.click();
    }
  };

  if (!isShared) {
    return (
      <Button
        onClick={handleShare}
        disabled={loading}
        variant="outline"
        size="sm"
        className="flex items-center gap-2"
      >
        <Share2 size={16} />
        Share
      </Button>
    );
  }

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        size="sm"
        className="flex items-center gap-2"
      >
        <Share2 size={16} />
        Shared
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTitle>Credential Share Details</DialogTitle>
        <DialogContent>
          {shareData ? (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Share Link</label>
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={shareData.share_url}
                    readOnly
                    className="flex-1 px-3 py-2 border rounded-md text-sm"
                  />
                  <Button
                    onClick={handleCopyLink}
                    size="sm"
                    variant="outline"
                  >
                    <Copy size={16} />
                  </Button>
                </div>
              </div>

              {shareData.qr_code && (
                <div>
                  <label className="text-sm font-medium">QR Code</label>
                  <div className="flex flex-col items-center gap-2 mt-2">
                    <img
                      src={shareData.qr_code}
                      alt="QR Code"
                      className="w-40 h-40"
                    />
                    <Button
                      onClick={handleDownloadQR}
                      size="sm"
                      variant="outline"
                      className="flex items-center gap-2"
                    >
                      <Download size={16} />
                      Download
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-4">Loading share details...</div>
          )}
        </DialogContent>
          <DialogFooter>
          <Button onClick={() => setOpen(false)} variant="outline">
            Close
          </Button>
          <Button
            onClick={handleUnshare}
            disabled={loading}
            variant="destructive"
          >
            Stop Sharing
          </Button>
          </DialogFooter>
      </Dialog>
    </>
  );
};
