/**
 * Verify Shared Credential Card for Verifier Portal
 * Displays shared credential with verification status
 */

import React, { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { useVerifierSharing } from '../sharing.hook';

interface VerifySharedCredentialCardProps {
  shareToken: string;
}

export const VerifySharedCredentialCard: React.FC<VerifySharedCredentialCardProps> = ({ shareToken }) => {
  const { getSharedCredential, verifySharedCredential, loading, error, credential, verification } = useVerifierSharing();

  useEffect(() => {
    const loadCredential = async () => {
      try {
        await getSharedCredential(shareToken);
        await verifySharedCredential(shareToken);
      } catch (err) {
        // Error is handled by the hook
      }
    };

    loadCredential();
  }, [shareToken, getSharedCredential, verifySharedCredential]);

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="text-center">Loading credential...</div>
        </CardContent>
      </Card>
    );
  }

  if (error || !credential) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="py-8">
          <div className="text-center text-red-600">{error || 'Credential not found'}</div>
        </CardContent>
      </Card>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'revoked':
        return <AlertCircle className="text-red-600" size={20} />;
      case 'expired':
        return <Clock className="text-yellow-600" size={20} />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string): 'success' | 'error' | 'warning' | 'default' => {
    switch (status) {
      case 'active':
        return 'success';
      case 'revoked':
        return 'error';
      case 'expired':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            {getStatusIcon(credential.status)}
            {credential.metadata?.title || credential.type}
          </CardTitle>
          <Badge color={getStatusColor(credential.status)}>
            {credential.status.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Verification Status */}
        {verification && (
          <div className="space-y-3">
            <h3 className="font-semibold">Verification Status</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                {verification.is_valid ? (
                  <CheckCircle className="text-green-600" size={18} />
                ) : (
                  <AlertCircle className="text-red-600" size={18} />
                )}
                <span className="text-sm">
                  {verification.is_valid ? 'Valid' : 'Invalid'}
                </span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                {verification.issuer_accredited ? (
                  <CheckCircle className="text-green-600" size={18} />
                ) : (
                  <AlertCircle className="text-red-600" size={18} />
                )}
                <span className="text-sm">
                  {verification.issuer_accredited ? 'Accredited' : 'Not Accredited'}
                </span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                {verification.not_revoked ? (
                  <CheckCircle className="text-green-600" size={18} />
                ) : (
                  <AlertCircle className="text-red-600" size={18} />
                )}
                <span className="text-sm">
                  {verification.not_revoked ? 'Not Revoked' : 'Revoked'}
                </span>
              </div>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                {verification.not_expired ? (
                  <CheckCircle className="text-green-600" size={18} />
                ) : (
                  <AlertCircle className="text-red-600" size={18} />
                )}
                <span className="text-sm">
                  {verification.not_expired ? 'Not Expired' : 'Expired'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Credential Details */}
        <div className="space-y-3">
          <h3 className="font-semibold">Credential Details</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Issuer</p>
              <p className="font-medium">{credential.issuer.name}</p>
            </div>
            <div>
              <p className="text-gray-600">Issued Date</p>
              <p className="font-medium">
                {new Date(credential.issued_at).toLocaleDateString()}
              </p>
            </div>
            {credential.expires_at && (
              <div>
                <p className="text-gray-600">Expiration Date</p>
                <p className="font-medium">
                  {new Date(credential.expires_at).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Claims */}
        {Object.keys(credential.claims).length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold">Claims</h3>
            <div className="space-y-2">
              {Object.entries(credential.claims).map(([key, value]) => (
                <div key={key} className="flex justify-between text-sm p-2 bg-gray-50 rounded">
                  <span className="text-gray-600">{key}</span>
                  <span className="font-medium">
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* QR Code */}
        {credential.qr_code && (
          <div className="space-y-3">
            <h3 className="font-semibold">QR Code</h3>
            <div className="flex justify-center">
              <img
                src={credential.qr_code}
                alt="Credential QR Code"
                className="w-40 h-40"
              />
            </div>
          </div>
        )}

        {/* Verification Timestamp */}
        <div className="text-xs text-gray-500 text-center pt-4 border-t">
          Verified on {new Date(verification?.verification_timestamp || Date.now()).toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
};
