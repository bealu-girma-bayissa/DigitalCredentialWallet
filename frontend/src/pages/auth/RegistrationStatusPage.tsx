import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Clock, AlertCircle, Loader } from 'lucide-react';
import { registrationApi } from '@/modules/auth/services/registration.api';

interface RegistrationStatus {
  organization_id: string;
  organization_name: string;
  status: string;
  registration_role: string;
  submitted_at?: string;
  last_updated?: string;
  admin_notes?: string;
  approval_date?: string;
}

const statusConfig = {
  draft: { label: 'Draft', icon: Clock, color: 'text-gray-600', bg: 'bg-gray-50' },
  pending: { label: 'Pending Review', icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  submitted: { label: 'Submitted', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
  under_review: { label: 'Under Review', icon: Loader, color: 'text-blue-600', bg: 'bg-blue-50' },
  verified: { label: 'Verified', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
  approved: { label: 'Approved', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
  rejected: { label: 'Rejected', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50' },
  api_provisioning: { label: 'API Provisioning', icon: Loader, color: 'text-purple-600', bg: 'bg-purple-50' },
  production_enabled: { label: 'Production Enabled', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
};

export const RegistrationStatusPage: React.FC = () => {
  const navigate = useNavigate();
  const { organizationId } = useParams<{ organizationId: string }>();
  const [status, setStatus] = useState<RegistrationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [isPolling, setIsPolling] = useState(true);

  const fetchStatus = async () => {
    if (!organizationId) {
      setError('Organization ID not found');
      setLoading(false);
      return;
    }

    try {
      const response = await registrationApi.getRegistrationStatus(organizationId);
      if (response.success && response.data) {
        setStatus(response.data);
        setError(null);
        setLastChecked(new Date());

        // Stop polling if status is final
        const finalStatuses = ['approved', 'rejected', 'production_enabled'];
        if (finalStatuses.includes(response.data.status)) {
          setIsPolling(false);
        }
      } else {
        setError(response.error || 'Failed to fetch status');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch registration status');
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchStatus();
  }, [organizationId]);

  // Poll for status updates every 30 seconds
  useEffect(() => {
    if (!isPolling) return;

    const interval = setInterval(() => {
      fetchStatus();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [organizationId, isPolling]);

  if (loading && !status) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-[#009A44] animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-roboto">Fetching registration status...</p>
        </div>
      </div>
    );
  }

  if (error && !status) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle size={24} /> Error
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">{error}</p>
            <Button
              onClick={() => navigate('/auth/issuer-landing')}
              className="w-full bg-[#009A44] hover:bg-[#007A35]"
            >
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!status) return null;

  const currentConfig = statusConfig[status.status as keyof typeof statusConfig] || statusConfig.pending;
  const StatusIcon = currentConfig.icon;
  const isApproved =
    status.status === 'approved' ||
    status.status === 'production_enabled' ||
    status.status === 'verified';
  const isRejected = status.status === 'rejected';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 font-poppins">Registration Status</h1>
          <p className="text-gray-600 font-roboto">
            {isPolling ? 'Auto-refreshing every 30 seconds' : 'Registration completed'}
          </p>
        </div>

        {/* Status Card */}
        <Card className={`border-l-4 ${currentConfig.bg}`}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <StatusIcon className={`w-8 h-8 ${currentConfig.color}`} />
                <div>
                  <CardTitle className={currentConfig.color}>{currentConfig.label}</CardTitle>
                  <p className="text-sm text-gray-600">{status.organization_name}</p>
                </div>
              </div>
              {isPolling && <Loader className="w-5 h-5 text-gray-400 animate-spin" />}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-600 uppercase">Organization Role</p>
                <p className="font-semibold text-gray-900 capitalize">{status.registration_role}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 uppercase">Status</p>
                <p className="font-semibold text-gray-900 capitalize">{status.status.replace('_', ' ')}</p>
              </div>
              {status.submitted_at && (
                <div>
                  <p className="text-xs text-gray-600 uppercase">Submitted</p>
                  <p className="text-sm text-gray-900">
                    {new Date(status.submitted_at).toLocaleDateString()}
                  </p>
                </div>
              )}
              {status.approval_date && (
                <div>
                  <p className="text-xs text-gray-600 uppercase">Approved</p>
                  <p className="text-sm text-gray-900">
                    {new Date(status.approval_date).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>

            {status.admin_notes && (
              <div className="bg-white p-3 rounded border border-gray-200">
                <p className="text-xs text-gray-600 uppercase font-semibold">Admin Notes</p>
                <p className="text-sm text-gray-700 mt-1">{status.admin_notes}</p>
              </div>
            )}

            {lastChecked && (
              <p className="text-xs text-gray-500 text-center">
                Last checked: {lastChecked.toLocaleTimeString()}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Status Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>What to Expect</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className={`flex gap-4 ${isApproved ? 'opacity-100' : 'opacity-50'}`}>
                <CheckCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${isApproved ? 'text-green-600' : 'text-gray-400'}`} />
                <div>
                  <p className="font-semibold text-gray-900">Application Submitted</p>
                  <p className="text-sm text-gray-600">Your registration has been received</p>
                </div>
              </div>

              <div
                className={`flex gap-4 ${['under_review', 'verified', 'api_provisioning', 'production_enabled', 'approved'].includes(status.status) ? 'opacity-100' : 'opacity-50'}`}
              >
                <Clock className="w-5 h-5 flex-shrink-0 mt-0.5 text-yellow-600" />
                <div>
                  <p className="font-semibold text-gray-900">Under Review</p>
                  <p className="text-sm text-gray-600">Our team is verifying your information</p>
                </div>
              </div>

              <div className={`flex gap-4 ${isApproved ? 'opacity-100' : 'opacity-50'}`}>
                <CheckCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${isApproved ? 'text-green-600' : 'text-gray-400'}`} />
                <div>
                  <p className="font-semibold text-gray-900">Approved & Ready</p>
                  <p className="text-sm text-gray-600">Access your dashboard and start using the platform</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-3">
          {isApproved && (
            <>
              <Button
                onClick={() => navigate(status.registration_role === 'issuer' ? '/issuer/dashboard' : '/verifier/dashboard')}
                className="flex-1 bg-[#009A44] hover:bg-[#007A35]"
              >
                Go to Dashboard
              </Button>
            </>
          )}

          {!isApproved && (
            <>
              <Button
                onClick={fetchStatus}
                variant="outline"
                className="flex-1"
              >
                Refresh Now
              </Button>
              <Button
                onClick={() => navigate('/auth/issuer-landing')}
                variant="ghost"
                className="flex-1"
              >
                Back
              </Button>
            </>
          )}

          {isRejected && (
            <Button
              onClick={() => navigate(status.registration_role === 'issuer' ? '/auth/issuer-landing' : '/auth/verifier-landing')}
              variant="outline"
              className="flex-1"
            >
              Try Again
            </Button>
          )}
        </div>

        {/* Help Section */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <p className="text-sm text-blue-900">
              💡 <strong>Tip:</strong> This page will automatically refresh every 30 seconds. You can also come back to check your status at any time.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
