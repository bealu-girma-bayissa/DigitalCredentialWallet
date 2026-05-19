/**
 * Verification History Detail Page
 * 
 * Shows detailed information about a specific verification result
 */

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { 
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
  Building2,
  Calendar,
  Shield,
  AlertCircle,
  Download,
  RefreshCw
} from 'lucide-react';
import { historyApi } from '@/modules/verifier/features/history/history.api';
import { Loader } from '@/shared/components/Loader';

export function VerifierHistoryDetailPage() {
  const { resultId } = useParams<{ resultId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadResult = async () => {
      if (!resultId) {
        setError('Invalid verification result ID');
        setIsLoading(false);
        return;
      }

      try {
        const data = await historyApi.getVerificationResult(resultId);
        setResult(data);
      } catch (err: any) {
        console.error('Failed to load verification result:', err);
        setError(err.response?.data?.error || 'Failed to load verification result');
      } finally {
        setIsLoading(false);
      }
    };

    loadResult();
  }, [resultId]);

  const handleDownloadReport = () => {
    if (!result) return;

    try {
      const reportData = {
        id: result.id,
        status: result.status,
        issuer: result.issuer_name,
        credentialType: result.credential_type,
        verifiedAt: result.created_at,
        verifiedClaims: result.verified_claims || {},
        checksummary: result.checks_summary || {},
      };

      const jsonString = JSON.stringify(reportData, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `verification-report-${result.id}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: 'Downloaded',
        description: 'Verification report downloaded successfully',
      });
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to download report',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 lg:p-8">
        <Loader />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="p-6 lg:p-8 space-y-6">
        <Button variant="outline" onClick={() => navigate('/verifier/history')} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to History
        </Button>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-6 w-6 text-red-600" />
              <div>
                <p className="font-semibold text-red-900">Error Loading Result</p>
                <p className="text-sm text-red-700 mt-1">{error || 'Verification result not found'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isVerified =
    result.status === 'verified' ||
    result.status === 'success' ||
    result.ui_status === 'verified';

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => navigate('/verifier/history')} className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Verification Result</h1>
            <p className="text-gray-600 mt-1">ID: {result.id}</p>
          </div>
        </div>
        <Button onClick={handleDownloadReport} className="gap-2 bg-[#009A44] hover:bg-[#007A35]">
          <Download className="h-4 w-4" />
          Download Report
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status Card */}
          <Card className={`border-2 ${isVerified ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                {isVerified ? (
                  <CheckCircle2 className="h-12 w-12 text-green-600 flex-shrink-0" />
                ) : (
                  <XCircle className="h-12 w-12 text-red-600 flex-shrink-0" />
                )}
                <div>
                  <p className={`text-2xl font-bold ${isVerified ? 'text-green-900' : 'text-red-900'}`}>
                    {isVerified ? 'Verification Successful' : 'Verification Failed'}
                  </p>
                  <p className={`text-sm ${isVerified ? 'text-green-700' : 'text-red-700'}`}>
                    {isVerified
                      ? 'The credential has been verified and is valid'
                      : 'The credential could not be verified'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Credential Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#009A44]" />
                Credential Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600 mb-1">Credential Type</p>
                  <p className="font-semibold text-gray-900">{result.credential_type || 'Unknown'}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600 mb-1">Issuer</p>
                  <p className="font-semibold text-gray-900">{result.issuer_name || 'Unknown'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Verified Claims */}
          {isVerified && result.verified_claims && Object.keys(result.verified_claims).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-[#009A44]" />
                  Verified Claims
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(result.verified_claims).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <span className="text-gray-700 capitalize font-medium">{key.replace(/_/g, ' ')}</span>
                      <span className="text-gray-900 font-semibold text-right max-w-xs truncate">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Verification Checks */}
          {result.checks_summary && Object.keys(result.checks_summary).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-[#009A44]" />
                  Verification Checks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(result.checks_summary).map(([checkName, passed]) => (
                    <div key={checkName} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <span className="text-gray-700 capitalize font-medium">{checkName.replace(/_/g, ' ')}</span>
                      {passed ? (
                        <Badge className="bg-green-100 text-green-800 gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Passed
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="gap-1">
                          <XCircle className="h-3 w-3" />
                          Failed
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Details Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Verified At
                </p>
                <p className="font-semibold text-gray-900">
                  {new Date(result.created_at).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1 flex items-center gap-1">
                  <Building2 className="h-4 w-4" />
                  Issuer DID
                </p>
                <p className="font-mono text-xs text-gray-900 break-all">{result.issuer_did || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1">Status</p>
                <Badge className={isVerified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                  {result.status}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Actions Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full gap-2">
                <RefreshCw className="h-4 w-4" />
                Re-verify
              </Button>
              <Button variant="outline" className="w-full gap-2">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
