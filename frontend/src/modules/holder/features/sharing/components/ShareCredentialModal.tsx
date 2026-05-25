import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip';
import { Copy, QrCode, Loader2 } from 'lucide-react';
import { useSharing } from '../sharing.hook';

interface ShareCredentialModalProps {
  open: boolean;
  credentialId: string;
  credentialType: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export const ShareCredentialModal: React.FC<ShareCredentialModalProps> = ({
  open,
  credentialId,
  credentialType,
  onClose,
  onSuccess,
}) => {
  const { enableSharing, loading, error, shareData } = useSharing();
  const [title, setTitle] = useState(credentialType);
  const [description, setDescription] = useState('');
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      await enableSharing({
        credential_id: credentialId,
        metadata: {
          title,
          description,
        },
      });
      onSuccess?.();
    } catch (err) {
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

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share Credential</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {!shareData ? (
            <>
              <p className="text-sm text-muted-foreground">
                Make this credential publicly shareable. Anyone with the link
                can view and verify it.
              </p>

              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Description (optional)
                </label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={loading}
                  rows={3}
                />
              </div>
            </>
          ) : (
            <>
              <Alert variant="default" className="border-green-500 text-green-700">
                <AlertTitle>Success</AlertTitle>
                <AlertDescription>
                  Credential is now shareable!
                </AlertDescription>
              </Alert>

              <div className="rounded-lg border bg-card p-4">
                <p className="mb-2 text-sm font-medium">Share Link</p>
                <div className="flex gap-2 items-center">
                  <Input value={shareData.share_url} readOnly />
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={handleCopyLink}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {copied ? 'Copied!' : 'Copy link'}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>

              <div className="rounded-lg border bg-card p-4">
                <p className="mb-2 text-sm font-medium">QR Code</p>
                <div className="flex flex-col items-center gap-2">
                  <img
                    src={shareData.qr_code}
                    alt="Credential QR Code"
                    className="w-48 h-48"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadQR}
                  >
                    <QrCode className="mr-2 h-4 w-4" />
                    Download QR Code
                  </Button>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                Share the link or QR code with employers, verifiers, or anyone
                who needs to verify your credential.
              </p>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {shareData ? 'Close' : 'Cancel'}
          </Button>
          {!shareData && (
            <Button onClick={handleShare} disabled={loading || !title}>
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {loading ? 'Enabling...' : 'Enable Sharing'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
