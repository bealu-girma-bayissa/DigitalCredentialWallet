import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  XCircle,
  Lock,
  Clock,
  Building,
  Shield,
  User,
  Fingerprint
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
}

function humanizeLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase())
    .trim();
}

function renderClaimValue(value: any): React.ReactNode {
  if (value === null || value === undefined) return <span className="text-gray-400">—</span>;
  if (typeof value === 'boolean') return <span>{value ? 'Yes' : 'No'}</span>;
  if (Array.isArray(value)) {
    return (
      <div className="flex flex-wrap gap-1 justify-end">
        {value.map((v, i) => (
          <Badge key={i} variant="secondary" className="text-[10px] py-0">{String(v)}</Badge>
        ))}
      </div>
    );
  }
  if (typeof value === 'object') {
    return (
      <div className="space-y-1 pl-2 border-l-2 border-gray-100 text-right">
        {Object.entries(value).map(([k, v]) => (
          <div key={k} className="text-xs">
            <span className="font-semibold text-gray-500">{humanizeLabel(k)}: </span>
            {renderClaimValue(v)}
          </div>
        ))}
      </div>
    );
  }
  return <span className="font-medium">{String(value)}</span>;
}

export function VerificationResult({
  status,
  verifiedClaims,
  credentialDisclosures,
  validityChecks,
  onReset,
}: VerificationResultProps) {
  const isVerified = status === 'verified';

  const issuerName = credentialDisclosures[0]?.issuer_org || validityChecks[0]?.issuer || 'Verified Issuer';
  const credentialType = credentialDisclosures[0]?.credential_type || validityChecks[0]?.credential_type || 'Digital Credential';
  const expiresAt = credentialDisclosures[0]?.expires_at;
  const credentialStatus = credentialDisclosures[0]?.credential_status || 'active';

  // Group verified claims into human-friendly sections
  const groupedClaims = React.useMemo(() => {
    const groups: Record<string, Record<string, any>> = {
      'Identity': {},
      'Credential Info': {},
      'Issuer': {},
    };

    if (verifiedClaims && typeof verifiedClaims === 'object') {
      Object.entries(verifiedClaims).forEach(([key, value]) => {
        const lower = key.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (['fullname', 'name', 'fin', 'nationalid', 'nationalid', 'dob', 'dateofbirth', 'gender', 'photo', 'firstname', 'lastname', 'middlename'].some(x => lower.includes(x))) {
          groups['Identity'][key] = value;
        } else if (['issuer', 'organization', 'org', 'signatory', 'seal', 'authority'].some(x => lower.includes(x))) {
          groups['Issuer'][key] = value;
        } else {
          groups['Credential Info'][key] = value;
        }
      });
    }
    return Object.fromEntries(Object.entries(groups).filter(([_, v]) => Object.keys(v).length > 0));
  }, [verifiedClaims]);

  return (
    <div className="space-y-6">
      {/* ── Status Header with Issuer Quick Info ── */}
      <Card className={`${isVerified ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'} overflow-hidden`}>
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-full ${isVerified ? 'bg-green-100' : 'bg-red-100'}`}>
              {isVerified ? (
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              ) : (
                <XCircle className="h-8 w-8 text-red-600" />
              )}
            </div>
            <div className="flex-1">
              <h3 className={`text-xl font-bold ${isVerified ? 'text-green-900' : 'text-red-900'}`}>
                {isVerified ? '✓ Credential Verified' : '✗ Verification Failed'}
              </h3>
              <p className={`text-sm ${isVerified ? 'text-green-700' : 'text-red-700'}`}>
                {isVerified ? 'Digital signature valid. All checks passed.' : 'Credential could not be verified.'}
              </p>
            </div>
            <Badge variant={isVerified ? 'default' : 'destructive'} className="text-xs px-3 py-1">
              <Shield className="h-3 w-3 mr-1" />
              {isVerified ? 'AUTHENTIC' : 'INVALID'}
            </Badge>
          </div>

          {isVerified && (
            <div className="mt-4 pt-4 border-t border-green-200 flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2 bg-green-100/50 px-3 py-1.5 rounded-lg">
                <Building className="h-4 w-4 text-green-600" />
                <span className="text-green-800 font-semibold">{issuerName}</span>
              </div>
              <div className="flex items-center gap-2 bg-green-100/50 px-3 py-1.5 rounded-lg">
                <Fingerprint className="h-4 w-4 text-green-600" />
                <span className="text-green-800">{credentialType}</span>
              </div>
              {expiresAt && (
                <div className="flex items-center gap-2 bg-green-100/50 px-3 py-1.5 rounded-lg">
                  <Clock className="h-4 w-4 text-green-600" />
                  <span className="text-green-800">Exp: {new Date(expiresAt).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Issuing Authority Card (Prominent, always shown when verified) ── */}
      {isVerified && (
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-blue-100">
                <Building className="h-6 w-6 text-blue-700" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Issuing Authority</p>
                <p className="text-lg font-bold text-blue-900">{issuerName}</p>
                <p className="text-sm text-blue-700">
                  Trusted Issuer • Status: <span className="font-semibold capitalize">{credentialStatus}</span>
                </p>
              </div>
              <Badge variant="outline" className="bg-blue-50 border-blue-300 text-blue-700 px-3 py-1">
                <Fingerprint className="h-3 w-3 mr-1" />
                VERIFIED
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Verified Claims (Grouped by section) ── */}
      {Object.keys(groupedClaims).length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="h-5 w-5 text-gray-600" />
              Verified Credential Data
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {Object.entries(groupedClaims).map(([groupName, claims]) => (
              <div key={groupName}>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <div className="w-1 h-4 rounded-full bg-gray-300" />
                  {groupName}
                </h4>
                <div className="bg-gray-50 rounded-xl divide-y divide-gray-100 border border-gray-100 overflow-hidden">
                  {Object.entries(claims).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center px-4 py-3 hover:bg-white transition-colors">
                      <span className="text-sm font-medium text-gray-700">{humanizeLabel(key)}</span>
                      <span className="text-sm text-gray-900 text-right max-w-[55%] break-words font-medium">
                        {renderClaimValue(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* ── Disclosed Fields with Issuer Info ── */}
      {credentialDisclosures.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Lock className="h-5 w-5 text-gray-600" />
              Shared Fields
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {credentialDisclosures.map((disclosure) => (
              <div key={disclosure.credential_id} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-semibold text-gray-900">{disclosure.credential_type}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Building className="h-3.5 w-3.5 text-gray-400" />
                      <p className="text-sm text-gray-500">{disclosure.issuer_org}</p>
                    </div>
                  </div>
                  <Badge
                    variant={disclosure.credential_status === 'active' ? 'default' : 'secondary'}
                    className="capitalize"
                  >
                    {disclosure.credential_status}
                  </Badge>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Disclosed Fields:</p>
                  <div className="flex flex-wrap gap-2">
                    {disclosure.disclosed_claims.map((claim, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs px-3 py-1 bg-white">
                        {humanizeLabel(claim)}
                      </Badge>
                    ))}
                  </div>
                </div>
                {disclosure.expires_at && (
                  <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
                    <Clock className="h-3 w-3" />
                    Expires: {new Date(disclosure.expires_at).toLocaleDateString()}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* ── Validity / Security Checks ── */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-gray-600" />
            Security Checks
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {validityChecks.map((credential) => (
            <div key={credential.credential_id} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-gray-900 text-sm">{credential.credential_type}</p>
                <p className="text-xs text-gray-500">Issuer: {credential.issuer}</p>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {credential.checks.map((check, idx) => (
                  <div key={idx} className={`flex items-center gap-3 text-sm p-2.5 rounded-lg ${
                    check.status === 'passed' ? 'bg-green-50' : 'bg-red-50'
                  }`}>
                    {check.status === 'passed' ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600 flex-shrink-0" />
                    )}
                    <span className={`font-medium ${check.status === 'passed' ? 'text-green-800' : 'text-red-800'}`}>
                      {check.name}
                    </span>
                    {check.message && (
                      <span className="text-xs text-gray-500 ml-auto">{check.message}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={onReset} variant="outline" className="flex-1">
          Verify Another
        </Button>
        {isVerified && (
          <Button variant="default" className="flex-1" onClick={() => window.print()}>
            Print Report
          </Button>
        )}
      </div>
    </div>
  );
}