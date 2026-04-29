import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Building2, Mail, Phone, MapPin, Globe, FileText, CheckCircle2, Clock } from 'lucide-react';
import baseClient from '@/core/api/baseClient';

interface Organization {
  id: string;
  name: string;
  organization_type: string;
  official_email: string;
  official_phone: string;
  country: string;
  city: string;
  address: string;
  website_url?: string;
  registration_number?: string;
  status: string;
  created_at: string;
  use_case_description?: string;
  is_authorized_representative?: boolean;
}

export const IssuerSettingsPage: React.FC = () => {
  const { toast } = useToast();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchOrganizationDetails();
  }, []);

  const fetchOrganizationDetails = async () => {
    try {
      const response = await baseClient.get('/organizations/');
      if (response.data && response.data.results && response.data.results.length > 0) {
        setOrganization(response.data.results[0]);
      } else if (response.data && response.data.length > 0) {
        setOrganization(response.data[0]);
      }
    } catch (error: any) {
      console.error('Failed to fetch organization details:', error);
      toast({ title: 'Error', description: 'Failed to load organization details', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status?: string) => {
    const statusMap: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
      'org_details': { bg: 'bg-blue-100', text: 'text-blue-800', icon: <Clock size={16} /> },
      'submitted': { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: <Clock size={16} /> },
      'approved': { bg: 'bg-green-100', text: 'text-green-800', icon: <CheckCircle2 size={16} /> },
      'rejected': { bg: 'bg-red-100', text: 'text-red-800', icon: <FileText size={16} /> },
    };
    const safeStatus = status || 'org_details';
    const config = statusMap[safeStatus] || statusMap['org_details'];
    return (
      <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${config.bg} ${config.text} text-sm font-medium w-fit`}>
        {config.icon}
        {safeStatus.replace('_', ' ').toUpperCase()}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading organization details...</p>
        </div>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md bg-white">
          <CardContent className="pt-6 text-center">
            <Building2 size={48} className="mx-auto mb-4 text-slate-400" />
            <p className="text-slate-600 mb-4">No organization found</p>
            <Button className="bg-violet-600 hover:bg-violet-700">Create Organization</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Organization Settings</h1>
          <p className="text-slate-600">Manage your organization information and details</p>
        </div>

        {/* Organization Overview */}
        <Card className="mb-6 border-l-4 border-l-violet-600 bg-white">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl flex items-center gap-2 text-slate-900">
                  <Building2 size={28} className="text-violet-600" />
                  {organization.name}
                </CardTitle>
              </div>
              {getStatusBadge(organization.status)}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Organization Type */}
              <div>
                <p className="text-sm font-semibold text-slate-600 mb-1">Organization Type</p>
                <p className="text-lg text-slate-900">{organization.organization_type}</p>
              </div>

              {/* Registration Number */}
              {organization.registration_number && (
                <div>
                  <p className="text-sm font-semibold text-slate-600 mb-1">Registration Number</p>
                  <p className="text-lg text-slate-900">{organization.registration_number}</p>
                </div>
              )}

              {/* Created Date */}
              <div>
                <p className="text-sm font-semibold text-slate-600 mb-1">Created Date</p>
                <p className="text-lg text-slate-900">{organization.created_at ? new Date(organization.created_at).toLocaleDateString() : 'N/A'}</p>
              </div>

              {/* Status */}
              <div>
                <p className="text-sm font-semibold text-slate-600 mb-1">Registration Status</p>
                <p className="text-lg text-slate-900 capitalize">{organization.status ? organization.status.replace('_', ' ') : 'Pending'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="mb-6 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <Mail size={20} className="text-violet-600" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-semibold text-slate-600 mb-2">Official Email</p>
                <a href={`mailto:${organization.official_email}`} className="text-violet-600 hover:underline flex items-center gap-2">
                  <Mail size={16} />
                  {organization.official_email}
                </a>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-600 mb-2">Official Phone</p>
                <a href={`tel:${organization.official_phone}`} className="text-violet-600 hover:underline flex items-center gap-2">
                  <Phone size={16} />
                  {organization.official_phone}
                </a>
              </div>

              {organization.website_url && (
                <div>
                  <p className="text-sm font-semibold text-slate-600 mb-2">Website</p>
                  <a href={organization.website_url} target="_blank" rel="noopener noreferrer" className="text-violet-600 hover:underline flex items-center gap-2">
                    <Globe size={16} />
                    {organization.website_url}
                  </a>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Location Information */}
        <Card className="mb-6 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <MapPin size={20} className="text-violet-600" />
              Location
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-semibold text-slate-600 mb-2">Country</p>
                <p className="text-slate-900">{organization.country}</p>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-600 mb-2">City</p>
                <p className="text-slate-900">{organization.city}</p>
              </div>

              <div className="md:col-span-2">
                <p className="text-sm font-semibold text-slate-600 mb-2">Address</p>
                <p className="text-slate-900">{organization.address}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Use Case Information */}
        {organization.use_case_description && (
          <Card className="mb-6 bg-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900">
                <FileText size={20} className="text-violet-600" />
                Use Case
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-900 leading-relaxed">{organization.use_case_description}</p>
            </CardContent>
          </Card>
        )}

        {/* Authorization Status */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-slate-900">
              <CheckCircle2 size={20} className="text-violet-600" />
              Authorization Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              {organization.is_authorized_representative ? (
                <>
                  <CheckCircle2 size={24} className="text-emerald-600" />
                  <div>
                    <p className="font-semibold text-emerald-900">Authorized Representative</p>
                    <p className="text-sm text-emerald-700">You are authorized to represent this organization</p>
                  </div>
                </>
              ) : (
                <>
                  <Clock size={24} className="text-amber-600" />
                  <div>
                    <p className="font-semibold text-amber-900">Pending Authorization</p>
                    <p className="text-sm text-amber-700">Authorization status pending</p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
