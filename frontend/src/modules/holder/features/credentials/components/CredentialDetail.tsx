import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Share2, Download, Copy, ArrowLeft, CheckCircle, AlertCircle, QrCode, Link as LinkIcon } from 'lucide-react';
import type { HolderCredentialDetail } from '../credentials.types';
import { ShareCredentialModal } from '../../sharing/components/ShareCredentialModal';

interface CredentialDetailProps {
  credential: HolderCredentialDetail;
  onBack?: () => void;
  onShare?: () => void;
  onDownload?: () => void;
  isLoading?: boolean;
}

export const CredentialDetail: React.FC<CredentialDetailProps> = ({
  credential,
  onBack,
  onShare,
  onDownload,
  isLoading = false,
}) => {
  const [copied, setCopied] = React.useState(false);
  const [shareModalOpen, setShareModalOpen] = React.useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareClick = () => {
    setShareModalOpen(true);
    onShare?.();
  };

  const holderInfo = credential.claims.holder_info || {};
  const issuerInfo = credential.claims.issuer_info || {};
  const credentialData = credential.claims.credential_data || {};

  // Extract wallet binding and verification info if available
  const walletId = (credential as any).wallet_id;
  const verificationStatus = (credential as any).verification_status;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            disabled={isLoading}
          >
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Credential Details</h1>
            <p className="text-gray-600">ID: {credential.credential_id}</p>
          </div>
        </div>
        <Badge className={credential.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
          {credential.status}
        </Badge>
      </div>

      {/* Wallet Binding Info */}
      {walletId && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle size={20} className="text-blue-600" />
              Wallet Binding
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm font-medium text-gray-600">Bound to Wallet</p>
              <p className="text-base font-semibold text-gray-900 mt-1">{walletId}</p>
            </div>
            {(credential as any).created_at && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-gray-600">Bound At</p>
                  <p className="text-base font-semibold text-gray-900 mt-1">
                    {new Date((credential as any).created_at).toLocaleDateString()}
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Verification Status */}
      {verificationStatus && (
        <Card className={verificationStatus.is_valid ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {verificationStatus.is_valid ? (
                <CheckCircle size={20} className="text-green-600" />
              ) : (
                <AlertCircle size={20} className="text-red-600" />
              )}
              Verification Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-600">Signature Valid</p>
              <Badge className={verificationStatus.is_valid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                {verificationStatus.is_valid ? 'Yes' : 'No'}
              </Badge>
            </div>
            {verificationStatus.verified_at && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium text-gray-600">Verified At</p>
                  <p className="text-base font-semibold text-gray-900 mt-1">
                    {new Date(verificationStatus.verified_at).toLocaleDateString()}
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Rendered SVG */}
      {credential.rendered_svg && (
        <Card>
          <CardHeader>
            <CardTitle>Credential Display</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 p-6 rounded-lg overflow-auto max-h-96">
              <div dangerouslySetInnerHTML={{ __html: credential.rendered_svg }} />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Holder Information */}
      {Object.keys(holderInfo).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Holder Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(holderInfo).map(([key, value]) => (
                <div key={key} className="space-y-1">
                  <p className="text-sm font-medium text-gray-600 capitalize">
                    {key.replace(/_/g, ' ')}
                  </p>
                  <p className="text-base font-semibold">{String(value)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Issuer Information */}
      {Object.keys(issuerInfo).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Issuer Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(issuerInfo).map(([key, value]) => (
                <div key={key} className="space-y-1">
                  <p className="text-sm font-medium text-gray-600 capitalize">
                    {key.replace(/_/g, ' ')}
                  </p>
                  <p className="text-base font-semibold">{String(value)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Credential Data */}
      {Object.keys(credentialData).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Credential Data</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(credentialData).map(([key, value]) => (
                <div key={key} className="space-y-1">
                  <p className="text-sm font-medium text-gray-600 capitalize">
                    {key.replace(/_/g, ' ')}
                  </p>
                  <p className="text-base font-semibold">{String(value)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Additional Claims */}
      {Object.keys(credential.claims).filter(
        k => !['holder_info', 'issuer_info', 'credential_data'].includes(k)
      ).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(credential.claims)
                .filter(([k]) => !['holder_info', 'issuer_info', 'credential_data'].includes(k))
                .map(([key, value]) => (
                  <div key={key} className="space-y-1">
                    <p className="text-sm font-medium text-gray-600 capitalize">
                      {key.replace(/_/g, ' ')}
                    </p>
                    <p className="text-base font-semibold">{String(value)}</p>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Metadata</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-sm font-medium text-gray-600">Issued At</p>
            <p className="text-base">{new Date(credential.issued_at).toLocaleString()}</p>
          </div>
          {credential.template_used && (
            <>
              <Separator />
              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">Template Used</p>
                <div className="space-y-1 text-sm">
                  {credential.template_used.type && (
                    <p>Type: {credential.template_used.type}</p>
                  )}
                  {credential.template_used.option && (
                    <p>Option: {credential.template_used.option}</p>
                  )}
                  {credential.template_used.version && (
                    <p>Version: {credential.template_used.version}</p>
                  )}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3 sticky bottom-0 bg-white p-4 border-t rounded-lg">
        <Button
          onClick={handleShareClick}
          disabled={isLoading || credential.status !== 'active'}
          className="flex items-center gap-2"
        >
          <Share2 size={18} />
          Share Credential
        </Button>
        <Button
          variant="outline"
          onClick={onDownload}
          disabled={isLoading}
          className="flex items-center gap-2"
        >
          <Download size={18} />
          Download
        </Button>
        <Button
          variant="outline"
          onClick={() => handleCopy(credential.credential_id)}
          disabled={isLoading}
          className="flex items-center gap-2"
        >
          <Copy size={18} />
          {copied ? 'Copied!' : 'Copy ID'}
        </Button>
      </div>

      {/* Share Modal */}
      <ShareCredentialModal
        open={shareModalOpen}
        credentialId={credential.credential_id}
        credentialType={credential.credential_type || 'Credential'}
        onClose={() => setShareModalOpen(false)}
        onSuccess={() => {
          setShareModalOpen(false);
        }}
      />
    </div>
  );
};
