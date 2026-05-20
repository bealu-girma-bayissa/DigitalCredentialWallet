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
import { Copy, Check, AlertCircle } from 'lucide-react';
import type { SharePresentationPayload } from '../shares.types';

interface ShareCredentialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  credentials: Array<{ id: string; type: string; option?: string }>;
  isLoading?: boolean;
  error?: string;
  shareUrl?: string;
  onSubmit: (data: SharePresentationPayload) => void;
}

export const ShareCredentialDialog: React.FC<ShareCredentialDialogProps> = ({
  open,
  onOpenChange,
  credentials,
  isLoading = false,
  error,
  shareUrl,
  onSubmit,
}) => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<SharePresentationPayload>({
    defaultValues: {
      credential_ids: [],
      disclosed_claims: [],
      expires_in_minutes: 60,
    },
  });

  const [copied, setCopied] = React.useState(false);
  const selectedCredentials = watch('credential_ids');
  const disclosedClaims = watch('disclosed_claims');

  const handleCopy = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const commonClaims = [
    'name',
    'email',
    'date_of_birth',
    'phone_number',
    'address',
    'national_id',
    'passport_number',
    'driver_license',
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Share Credentials</DialogTitle>
          <DialogDescription>
            Select credentials and claims to share with a verifier
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {shareUrl ? (
          <div className="space-y-4">
            <Card className="border-green-200 bg-green-50">
              <CardContent className="pt-6">
                <p className="text-sm font-medium text-green-900 mb-3">Share Link Generated</p>
                <div className="flex gap-2">
                  <Input
                    value={shareUrl}
                    readOnly
                    className="bg-white"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleCopy}
                    className="flex-shrink-0"
                  >
                    {copied ? <Check size={18} /> : <Copy size={18} />}
                  </Button>
                </div>
                <p className="text-xs text-green-700 mt-2">
                  Share this link with the verifier. It will expire in 60 minutes.
                </p>
              </CardContent>
            </Card>
            <Button onClick={() => onOpenChange(false)} className="w-full">
              Done
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Select Credentials */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Select Credentials to Share</Label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {credentials.map(cred => (
                  <div key={cred.id} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50">
                    <Checkbox
                      id={cred.id}
                      value={cred.id}
                      {...register('credential_ids')}
                    />
                    <Label htmlFor={cred.id} className="flex-1 cursor-pointer">
                      <div>
                        <p className="font-medium">{cred.type}</p>
                        {cred.option && <p className="text-sm text-gray-600">{cred.option}</p>}
                      </div>
                    </Label>
                  </div>
                ))}
              </div>
              {errors.credential_ids && (
                <p className="text-sm text-red-600">Please select at least one credential</p>
              )}
            </div>

            {/* Select Claims */}
            <div className="space-y-3 border-t pt-4">
              <Label className="text-base font-semibold">Select Claims to Disclose</Label>
              <p className="text-sm text-gray-600">
                Choose which information from your credentials to share
              </p>
              <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto">
                {commonClaims.map(claim => (
                  <div key={claim} className="flex items-center space-x-2">
                    <Checkbox
                      id={`claim-${claim}`}
                      value={claim}
                      {...register('disclosed_claims')}
                    />
                    <Label htmlFor={`claim-${claim}`} className="cursor-pointer capitalize">
                      {claim.replace(/_/g, ' ')}
                    </Label>
                  </div>
                ))}
              </div>
              {errors.disclosed_claims && (
                <p className="text-sm text-red-600">Please select at least one claim</p>
              )}
            </div>

            {/* Expiration */}
            <div className="space-y-3 border-t pt-4">
              <Label htmlFor="expires" className="text-base font-semibold">
                Link Expiration (minutes)
              </Label>
              <Input
                id="expires"
                type="number"
                min="5"
                max="1440"
                defaultValue="60"
                {...register('expires_in_minutes', { valueAsNumber: true })}
              />
              <p className="text-xs text-gray-600">
                The share link will expire after this duration
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Generating...' : 'Generate Share Link'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
