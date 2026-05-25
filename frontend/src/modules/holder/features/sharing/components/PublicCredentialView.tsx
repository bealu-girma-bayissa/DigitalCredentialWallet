import React, { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useSharing } from '../sharing.hook';

interface PublicCredentialViewProps {
  shareToken: string;
}

export const PublicCredentialView: React.FC<PublicCredentialViewProps> = ({ shareToken }) => {
  const { getSharedCredential, verifySharedCredential, loading, error, sharedCredential, verification } = useSharing();

  useEffect(() => {
    const loadCredential = async () => {
      try {
        await getSharedCredential(shareToken);
        await verifySharedCredential(shareToken);
      } catch (err) {
      }
    };

    loadCredential();
  }, [shareToken, getSharedCredential, verifySharedCredential]);

  if (loading) {
    return (
      <div className="container mx-auto max-w-3xl py-8 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !sharedCredential) {
    return (
      <div className="container mx-auto max-w-3xl py-8">
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            {error || 'Credential not found or no longer shared'}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-6 w-6 text-green-600" />;
      case 'revoked':
        return <XCircle className="h-6 w-6 text-red-600" />;
      case 'expired':
        return <Clock className="h-6 w-6 text-amber-600" />;
      default:
        return null;
    }
  };

  const getBadgeVariant = (status: string): 'default' | 'destructive' | 'secondary' | 'outline' => {
    switch (status) {
      case 'active':
        return 'default';
      case 'revoked':
        return 'destructive';
      case 'expired':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <div className="container mx-auto max-w-3xl py-8">
      <div className="rounded-lg border bg-card p-8 shadow-sm">
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            {getStatusIcon(sharedCredential.status)}
            <h1 className="text-2xl font-bold">
              {sharedCredential.metadata?.title || sharedCredential.type}
            </h1>
            <Badge variant={getBadgeVariant(sharedCredential.status)}>
              {sharedCredential.status.toUpperCase()}
            </Badge>
          </div>
          {sharedCredential.metadata?.description && (
            <p className="text-sm text-muted-foreground">
              {sharedCredential.metadata.description}
            </p>
          )}
        </div>

        <Separator className="mb-6" />

        {verification && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-3">Verification Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="flex items-center gap-2 p-4">
                  {verification.is_valid ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  <p className="text-sm">
                    {verification.is_valid ? 'Valid Credential' : 'Invalid Credential'}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-2 p-4">
                  {verification.issuer_accredited ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  <p className="text-sm">
                    {verification.issuer_accredited ? 'Issuer Accredited' : 'Issuer Not Accredited'}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-2 p-4">
                  {verification.not_revoked ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  <p className="text-sm">
                    {verification.not_revoked ? 'Not Revoked' : 'Revoked'}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-2 p-4">
                  {verification.not_expired ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  <p className="text-sm">
                    {verification.not_expired ? 'Not Expired' : 'Expired'}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        <Separator className="mb-6" />

        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-3">Credential Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Issuer</p>
              <p className="text-sm">{sharedCredential.issuer.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Issued Date</p>
              <p className="text-sm">
                {new Date(sharedCredential.issued_at).toLocaleDateString()}
              </p>
            </div>
            {sharedCredential.expires_at && (
              <div>
                <p className="text-xs text-muted-foreground font-medium">
                  Expiration Date
                </p>
                <p className="text-sm">
                  {new Date(sharedCredential.expires_at).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {Object.keys(sharedCredential.claims).length > 0 && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-3">Claims</h2>
            <div className="rounded-lg border bg-muted/50 p-4">
              {Object.entries(sharedCredential.claims).map(([key, value]) => (
                <div key={key} className="mb-2 last:mb-0">
                  <p className="text-xs text-muted-foreground font-medium">{key}</p>
                  <p className="text-sm">
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {sharedCredential.qr_code && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-3">QR Code</h2>
            <div className="flex justify-center">
              <img
                src={sharedCredential.qr_code}
                alt="Credential QR Code"
                className="w-48 h-48"
              />
            </div>
          </div>
        )}

        <Separator className="mb-4" />
        <p className="text-xs text-muted-foreground">
          Verified on{' '}
          {new Date(
            verification?.verification_timestamp || Date.now()
          ).toLocaleString()}
        </p>
      </div>
    </div>
  );
};
