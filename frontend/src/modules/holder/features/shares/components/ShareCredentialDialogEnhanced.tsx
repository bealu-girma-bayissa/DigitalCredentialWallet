import React from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Copy, Check, AlertCircle, QrCode, Download, Clock, Share2, CheckCircle2 } from 'lucide-react';
import type { SharePresentationPayload } from '../shares.types';

interface ShareCredentialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  credential: {
    id: string;
    type: string;
    claims?: Record<string, unknown>;
    data?: Record<string, unknown>;
    organization?: { name?: string };
    issued_at?: string;
  } | null;
  onSuccess?: () => void;
  isLoading?: boolean;
  error?: string | null;
  defaultExpiryDays?: number;
  onGenerateShare: (data: SharePresentationPayload) => Promise<{
    shareId: string;
    url: string;
    qrDataUrl: string;
    shortCode: string;
    expiresAt: string;
  }>;
}

export interface ShareFormData {
  credential_ids: string[];
  disclosed_claims: string[];
  expires_in_minutes: number;
}

export const ShareCredentialDialog: React.FC<ShareCredentialDialogProps> = ({
  open,
  onOpenChange,
  credential,
  onSuccess,
  isLoading = false,
  error = null,
  defaultExpiryDays = 7,
  onGenerateShare,
}) => {
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<ShareFormData>({
    defaultValues: {
      credential_ids: credential ? [credential.id] : [],
      disclosed_claims: [],
      expires_in_minutes: defaultExpiryDays * 24 * 60,
    },
  });

  const [step, setStep] = React.useState<'fields' | 'generated'>('fields');
  const [generatedShare, setGeneratedShare] = React.useState<{
    url: string;
    qrDataUrl: string;
    shortCode: string;
    expiresAt: string;
  } | null>(null);
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [copiedCode, setCopiedCode] = React.useState(false);

  const selectedCredentials = watch('credential_ids');
  const disclosedClaims = watch('disclosed_claims');

  React.useEffect(() => {
    if (credential) {
      setValue('credential_ids', [credential.id]);
    }
  }, [credential, setValue]);

  const handleCopy = async (text: string, type: 'link' | 'code') => {
    await navigator.clipboard.writeText(text);
    if (type === 'link') {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleDownloadQR = () => {
    if (generatedShare?.qrDataUrl) {
      const link = document.createElement('a');
      link.href = generatedShare.qrDataUrl;
      link.download = `credential-share-${generatedShare.shortCode}.png`;
      link.click();
    }
  };

  const onSubmit = async (data: ShareFormData) => {
    if (!credential) return;

    try {
      const result = await onGenerateShare({
        credential_ids: [credential.id],
        disclosed_claims: data.disclosed_claims,
        expires_in_minutes: data.expires_in_minutes,
      });

      setGeneratedShare({
        url: result.url,
        qrDataUrl: result.qrDataUrl,
        shortCode: result.shortCode,
        expiresAt: result.expiresAt,
      });
      setStep('generated');
      onSuccess?.();
    } catch (err) {
      console.error('Share generation failed:', err);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setStep('fields');
    setGeneratedShare(null);
    setValue('disclosed_claims', []);
  };

  const availableClaims = React.useMemo(() => {
    if (!credential) return [];
    return Object.keys(credential.claims || credential.data || {});
  }, [credential]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#2EC4B6]" />
            Share Credential
          </DialogTitle>
          <DialogDescription>
            {step === 'fields' && 'Select which information to share with the verifier'}
            {step === 'generated' && 'Your shareable credential link is ready'}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {step === 'fields' && credential && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Credential preview */}
            <Card className="border-[#2EC4B6]/20">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">{credential.type}</h3>
                    {credential.organization?.name && (
                      <p className="text-sm text-gray-600">{credential.organization.name}</p>
                    )}
                  </div>
                  <CheckCircle2 className="w-6 h-6 text-[#2EC4B6]" />
                </div>
              </CardContent>
            </Card>

            {/* Claims selection */}
            <div className="space-y-3">
              <Label>Select Information to Share</Label>
              <p className="text-sm text-gray-600">Choose which fields the verifier will see</p>
              {availableClaims.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto p-3 border rounded-lg bg-gray-50">
                  {availableClaims.map((claim) => (
                    <div key={claim} className="flex items-center gap-2">
                      <Checkbox
                        id={claim}
                        value={claim}
                        {...register('disclosed_claims')}
                      />
                      <Label htmlFor={claim} className="cursor-pointer capitalize flex-1">
                        {claim.replace(/_/g, ' ')}
                      </Label>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">No claims available</p>
              )}
              {disclosedClaims.length > 0 && (
                <p className="text-sm text-green-600">{disclosedClaims.length} field(s) selected</p>
              )}
            </div>

            {/* Expiration */}
            <div className="space-y-2">
              <Label htmlFor="expires">Expiration (days)</Label>
              <select
                id="expires"
                {...register('expires_in_minutes', { valueAsNumber: true })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#2EC4B6]"
              >
                <option value={1 * 24 * 60}>1 Day</option>
                <option value={7 * 24 * 60}>7 Days</option>
                <option value={30 * 24 * 60}>30 Days</option>
                <option value={90 * 24 * 60}>90 Days</option>
              </select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={disclosedClaims.length === 0 || isLoading}
                className="bg-[#2EC4B6] hover:bg-[#1ABC9C]"
              >
                {isLoading ? 'Generating...' : 'Generate Share Link'}
              </Button>
            </DialogFooter>
          </form>
        )}

        {step === 'generated' && generatedShare && (
          <div className="space-y-6">
            {/* QR Code */}
            <div className="flex flex-col items-center space-y-3">
              <Card className="p-4 border-[#2EC4B6]/20">
                <img
                  src={generatedShare.qrDataUrl}
                  alt="Share QR Code"
                  className="w-40 h-40"
                />
              </Card>
              <p className="text-sm text-gray-600">Scan to verify credential</p>
            </div>

            {/* Share link */}
            <div className="space-y-2">
              <Label>Share Link</Label>
              <div className="flex gap-2">
                <Input value={generatedShare.url} readOnly className="flex-1" />
                <Button
                  type="button"
                  size="icon"
                  onClick={() => handleCopy(generatedShare.url, 'link')}
                  className="bg-[#2EC4B6] hover:bg-[#1ABC9C]"
                >
                  {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {/* Share code */}
            <div className="space-y-2">
              <Label>Share Code</Label>
              <div className="flex gap-2">
                <Input value={generatedShare.shortCode} readOnly className="font-mono" />
                <Button
                  type="button"
                  size="icon"
                  onClick={() => handleCopy(generatedShare.shortCode, 'code')}
                  className="bg-[#2EC4B6] hover:bg-[#1ABC9C]"
                >
                  {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {/* Expiry */}
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-900 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Expires: {new Date(generatedShare.expiresAt).toLocaleDateString()}
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadQR}
                className="gap-2"
              >
                <Download className="w-4 h-4" />
                Download QR
              </Button>
              <Button type="button" onClick={handleClose} className="bg-[#2EC4B6] hover:bg-[#1ABC9C]">
                Done
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
