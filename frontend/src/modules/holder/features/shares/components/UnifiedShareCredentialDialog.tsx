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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useShareCredential } from '../hooks/useShareCredential';
import { Share2, CheckCircle2, Clock, Copy, Check, Download, QrCode, AlertCircle } from 'lucide-react';

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  credential?: {
    id: string;
    type: string;
    claims?: Record<string, unknown>;
    data?: Record<string, unknown>;
    organization?: { name?: string };
    issued_at?: string;
  } | null;
  credentials?: Array<{
    id: string;
    type: string;
    claims?: Record<string, unknown>;
    data?: Record<string, unknown>;
    organization?: { name?: string };
  }>;
  onSuccess?: () => void;
  defaultExpiryDays?: number;
}

type ShareFormData = {
  credential_ids: string[];
  disclosed_claims: string[];
  expires_in_minutes: number;
};

export const UnifiedShareCredentialDialog: React.FC<ShareDialogProps> = ({
  open,
  onOpenChange,
  credential,
  credentials,
  onSuccess,
  defaultExpiryDays = 7,
}) => {
  const share = useShareCredential();
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [copiedCode, setCopiedCode] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      share.reset();
      // If a specific credential is provided, skip selection step
      if (credential) {
        share.setStep('fields');
        share.setSelectedCredentials([credential]);
      }
    }
  }, [open, credential, share]);

  const mode = credential ? 'single' : 'multi';
  const availableClaims = React.useMemo(() => {
    const currentCred = mode === 'single' ? credential : share.selectedCredentials[0];
    if (!currentCred) return [];
    const rawClaims = currentCred.claims || currentCred.data || {};
    let allKeys: string[] = [];
    if (rawClaims.holder_info || rawClaims.credential_data) {
      const flat: string[] = [];
      if (rawClaims.holder_info && typeof rawClaims.holder_info === 'object') {
        flat.push(...Object.keys(rawClaims.holder_info as object));
      }
      if (rawClaims.credential_data && typeof rawClaims.credential_data === 'object') {
        flat.push(...Object.keys(rawClaims.credential_data as object));
      }
      allKeys = Array.from(new Set(flat));
    } else {
      allKeys = Object.keys(rawClaims);
    }

    const excludeKeys = [
      'full_name', 'fullname', 'full name',
      'national_id', 'nationalid', 'nid', 'fin', 'verified id', 'national id',
      'date_of_birth', 'dob', 'date of birth',
      'gender',
      'issuer_name', 'issuer_id', 'organization_name',
      'template_name', 'template_type', 'title', 'body_text',
      'credential_title'
    ];
    return allKeys.filter(k => !excludeKeys.includes(k.toLowerCase()));
  }, [mode, credential, share.selectedCredentials]);

  const displayCredentials = mode === 'single' ? (credential ? [credential] : []) : (credentials || []);

  const handleCopyLink = async () => {
    if (share.generatedShare?.url) {
      const success = await share.copyToClipboard(share.generatedShare.url);
      if (success) {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      }
    }
  };

  const handleCopyCode = async () => {
    if (share.generatedShare?.shortCode) {
      const success = await share.copyToClipboard(share.generatedShare.shortCode);
      if (success) {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2000);
      }
    }
  };

  const handleClose = () => {
    share.reset();
    onOpenChange(false);
  };

  const currentCredential = mode === 'single' ? displayCredentials[0] : share.selectedCredentials[0];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#2EC4B6]" />
            {mode === 'single' ? 'Share Credential' : 'Share Credentials'}
          </DialogTitle>
          <DialogDescription>
            {share.step === 'select' && 'Select credential(s) to share'}
            {share.step === 'fields' && 'Choose which information to disclose'}
            {share.step === 'generated' && 'Your shareable link is ready'}
          </DialogDescription>
        </DialogHeader>

        {share.error && share.step !== 'generated' && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
            {share.error}
          </div>
        )}

        {share.step === 'select' && (
          <div className="space-y-4">
            <Label>Select Credential{credentials && 's'}</Label>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {displayCredentials.map((cred) => (
                <div
                  key={cred.id}
                  onClick={() => share.toggleCredential(cred)}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                    share.selectedCredentials.some(c => c.id === cred.id)
                      ? 'border-[#2EC4B6] bg-[#2EC4B6]/5'
                      : 'hover:border-gray-400'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={share.selectedCredentials.some(c => c.id === cred.id)}
                      onCheckedChange={() => share.toggleCredential(cred)}
                    />
                    <div>
                      <p className="font-medium">{cred.type}</p>
                      {cred.organization?.name && (
                        <p className="text-sm text-gray-600">{cred.organization.name}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>Cancel</Button>
              <Button
                onClick={() => share.setStep('fields')}
                disabled={share.selectedCredentials.length === 0}
                className="bg-[#2EC4B6] hover:bg-[#1ABC9C]"
              >
                Next
              </Button>
            </DialogFooter>
          </div>
        )}

        {share.step === 'fields' && currentCredential && (
          <div className="space-y-4">
            <Card className="border-[#2EC4B6]/20">
              <CardHeader className="bg-gradient-to-r from-[#2EC4B6] to-[#1ABC9C] text-gray-900">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-gray-900">{currentCredential.type}</CardTitle>
                    {currentCredential.organization?.name && (
                      <p className="text-gray-900/70 text-sm mt-1">{currentCredential.organization.name}</p>
                    )}
                    {mode === 'multi' && share.selectedCredentials.length > 1 && (
                      <p className="text-gray-900/70 text-sm mt-1">+{share.selectedCredentials.length - 1} more</p>
                    )}
                  </div>
                  <CheckCircle2 className="w-6 h-6 text-gray-900" />
                </div>
              </CardHeader>
            </Card>

            <div className="space-y-3">
              <Label>Select Information to Share</Label>
              <p className="text-sm text-gray-600">Choose which fields the verifier will see</p>
              {availableClaims.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto p-3 border rounded-lg bg-gray-50">
                  {availableClaims.map((claim) => (
                    <div key={claim} className="flex items-center gap-2">
                      <Checkbox
                        id={claim}
                        checked={share.selectedFields.includes(claim)}
                        onCheckedChange={() => share.toggleField(claim)}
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
              {share.selectedFields.length > 0 && (
                <p className="text-sm text-green-600">{share.selectedFields.length} field(s) selected</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="expires">Expiration (days)</Label>
              <select
                id="expires"
                value={share.expiresIn}
                onChange={(e) => share.setExpiresIn(Number(e.target.value))}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#2EC4B6]"
              >
                <option value={1}>1 Day</option>
                <option value={7}>7 Days</option>
                <option value={30}>30 Days</option>
                <option value={90}>90 Days</option>
              </select>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => share.setStep('select')}>
                Back
              </Button>
              <Button
                onClick={() => share.handleGenerate()}
                disabled={share.selectedFields.length === 0 || share.isGenerating}
                className="bg-[#2EC4B6] hover:bg-[#1ABC9C]"
              >
                {share.isGenerating ? 'Creating...' : 'Generate Share'}
              </Button>
            </DialogFooter>
          </div>
        )}

        {share.step === 'generated' && share.generatedShare && (
          <div className="space-y-6">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900">
                The QR code contains only the verification link. Verifiers will see only the fields you selected.
              </p>
            </div>

            <div className="flex flex-col items-center space-y-3">
              <Card className="p-4 border-[#2EC4B6]/20">
                <img
                  src={share.generatedShare.qrDataUrl}
                  alt="Share QR Code"
                  className="w-40 h-40"
                />
              </Card>
              <p className="text-sm text-gray-600">Scan to verify</p>
            </div>

            <div className="space-y-2">
              <Label>Share Link</Label>
              <div className="flex gap-2">
                <Input value={share.generatedShare.url} readOnly className="flex-1" />
                <Button
                  type="button"
                  size="icon"
                  onClick={handleCopyLink}
                  className="bg-[#2EC4B6] hover:bg-[#1ABC9C]"
                >
                  {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Share Code</Label>
              <div className="flex gap-2">
                <Input value={share.generatedShare.shortCode} readOnly className="font-mono" />
                <Button
                  type="button"
                  size="icon"
                  onClick={handleCopyCode}
                  className="bg-[#2EC4B6] hover:bg-[#1ABC9C]"
                >
                  {copiedCode ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Expires: {new Date(share.generatedShare.expiresAt).toLocaleDateString()}
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => share.downloadQR(share.generatedShare!.qrDataUrl, `credential-share-${share.generatedShare!.shortCode}.png`)}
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
