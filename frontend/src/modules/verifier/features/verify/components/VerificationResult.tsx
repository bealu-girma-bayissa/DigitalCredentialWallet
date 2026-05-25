import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  XCircle,
  Lock,
  Clock,
  AlertCircle
} from 'lucide-react';

interface ValidityCheck {
  name: string;
  status: 'passed' | 'failed';
  message?: string;
}

interface CredentialDisclosure {
  credential_id: string;
  credential_uuid: string;
  credential_type: string;
  disclosed_claims: string[];
  issuer_org: string;
  expires_at: string;
  credential_status: string;
}

interface VerificationResultProps {
  status: 'verified' | 'failed';
  verifiedClaims: Record<string, any>;
  credentialDisclosures: CredentialDisclosure[];
  validityChecks: Array<{
    credential_id: string;
    credential_type: string;
    issuer: string;
    checks: ValidityCheck[];
  }>;
  onReset: () => void;
  onViewHistory?: () => void;
}

export function VerificationResult({
  status,
  verifiedClaims,
  credentialDisclosures,
  validityChecks,
  onReset,
  onViewHistory,
}: VerificationResultProps) {
  const isVerified = status === 'verified';

  const renderClaimValue = (value: any): React.ReactNode => {
    if (value === null || value === undefined) return <span className="text-gray-400">N/A</span>;
    if (typeof value === 'boolean') return <span>{value ? 'Yes' : 'No'}</span>;
    if (Array.isArray(value)) {
      return (
        <div className="flex flex-wrap gap-1">
          {value.map((v, i) => (
            <Badge key={i} variant="secondary" className="text-[10px] py-0">{String(v)}</Badge>
          ))}
        </div>
      );
    }
    if (typeof value === 'object') {
      return (
        <div className="space-y-1 pl-2 border-l-2 border-gray-100">
          {Object.entries(value).map(([k, v]) => (
            <div key={k} className="text-xs">
              <span className="font-semibold text-gray-500">{k}: </span>
              {renderClaimValue(v)}
            </div>
          ))}
        </div>
      );
    }
    return <span>{String(value)}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Status Header */}
      <Card className={isVerified ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            {isVerified ? (
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            ) : (
              <XCircle className="h-12 w-12 text-red-600" />
            )}
            <div className="flex-1">
              <h3 className={`text-2xl font-bold ${isVerified ? 'text-green-900' : 'text-red-900'}`}>
                {isVerified ? 'Credential Verified' : 'Verification Failed'}
              </h3>
              <p className={`text-sm ${isVerified ? 'text-green-700' : 'text-red-700'}`}>
                {isVerified
                  ? 'All validity checks passed'
                  : 'One or more validity checks failed'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Validity Checks */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Validity Checks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {validityChecks.map((credential) => (
            <div key={credential.credential_id} className="space-y-3 pb-4 border-b last:border-b-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900">{credential.credential_type}</p>
                  <p className="text-sm text-gray-500">Issuer: {credential.issuer}</p>
                </div>
              </div>
              <div className="space-y-2">
                {credential.checks.map((check, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-sm">
                    {check.status === 'passed' ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className="text-gray-700">{check.name}</span>
                    {check.message && (
                      <span className="text-gray-500 ml-auto">{check.message}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Credential Disclosures */}
      {credentialDisclosures.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Disclosed Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {credentialDisclosures.map((disclosure) => (
              <div key={disclosure.credential_id} className="space-y-3 pb-4 border-b last:border-b-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{disclosure.credential_type}</p>
                    <p className="text-sm text-gray-500">From: {disclosure.issuer_org}</p>
                  </div>
                  <Badge
                    variant={disclosure.credential_status === 'active' ? 'default' : 'secondary'}
                  >
                    {disclosure.credential_status}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Disclosed Claims:</p>
                  <div className="flex flex-wrap gap-2">
                    {disclosure.disclosed_claims.map((claim, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {claim}
                      </Badge>
                    ))}
                  </div>
                </div>
                {disclosure.expires_at && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock className="h-4 w-4" />
                    Expires: {new Date(disclosure.expires_at).toLocaleDateString()}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Verified Claims */}
      {Object.keys(verifiedClaims).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Verified Claims</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(verifiedClaims).map(([key, value]) => (
                <div key={key} className="flex justify-between items-start py-2 border-b last:border-b-0">
                  <span className="font-medium text-gray-700">{key}</span>
                  <span className="text-gray-600 text-right max-w-xs break-words">
                    {renderClaimValue(value)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        {onViewHistory && (
          <Button
            onClick={onViewHistory}
            className="flex-1 bg-[#D4A953] hover:bg-[#C49A45] text-[#1A2820] font-bold"
          >
            View in history
          </Button>
        )}
        <Button
          onClick={onReset}
          variant="outline"
          className="flex-1 border-[#E2DDD4]"
        >
          Verify another credential
        </Button>
      </div>
    </div>
  );
}
