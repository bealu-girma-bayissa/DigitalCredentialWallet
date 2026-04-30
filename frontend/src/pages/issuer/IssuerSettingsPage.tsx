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
      'org_details': { bg: 'bg-blue-100 border-blue-300', text: 'text-blue-800', icon: <Clock size={16} /> },
      'submitted': { bg: 'bg-amber-100 border-amber-300', text: 'text-amber-800', icon: <Clock size={16} /> },
      'approved': { bg: 'bg-emerald-100 border-emerald-300', text: 'text-emerald-800', icon: <CheckCircle2 size={16} /> },
      'rejected': { bg: 'bg-rose-100 border-rose-300', text: 'text-rose-800', icon: <FileText size={16} /> },
    };
    const safeStatus = status || 'org_details';
    const config = statusMap[safeStatus] || statusMap['org_details'];
    return (
      <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 ${config.bg} ${config.text} text-sm font-bold w-fit shadow-sm`}>
        {config.icon}
        {safeStatus.replace('_', ' ').toUpperCase()}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-violet-200"></div>
            <div className="absolute inset-0 rounded-full border-4 border-violet-600 border-t-transparent animate-spin"></div>
          </div>
          <p className="text-slate-600 font-medium">Loading organization details...</p>
        </div>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-slate-50 flex items-center justify-center p-8">
        <Card className="w-full max-w-md bg-white shadow-2xl border-0">
          <CardContent className="pt-12 pb-12 text-center">
            <div className="p-6 bg-gradient-to-br from-violet-100 to-purple-100 rounded-2xl w-fit mx-auto mb-6">
              <Building2 size={64} className="text-violet-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3">No Organization Found</h2>
            <p className="text-slate-600 mb-8">You need to create an organization to continue</p>
            <Button className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 shadow-lg h-12 px-8 rounded-xl">
              Create Organization
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-slate-50">
      <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Hero Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-violet-950 to-slate-900 rounded-2xl p-8 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full -ml-24 -mb-24" />
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white">Organization Settings</h1>
                <p className="text-violet-100 mt-1">Manage your organization information and details</p>
              </div>
            </div>
          </div>
        </div>

        {/* Organization Overview */}
        <Card className="border-0 shadow-2xl hover:shadow-2xl transition-all duration-300 bg-white">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b pb-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl">
                  <Building2 size={28} className="text-white" />
                </div>
                <CardTitle className="text-2xl text-slate-800">
                  {organization.name}
                </CardTitle>
              </div>
              {getStatusBadge(organization.status)}
            </div>
          </CardHeader>
          <CardContent className="p-8 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Organization Type */}
              <div className="p-4 bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl border border-violet-200">
                <p className="text-sm font-bold text-slate-600 mb-2 uppercase tracking-wider">Organization Type</p>
                <p className="text-lg font-semibold text-slate-800">{organization.organization_type}</p>
              </div>

              {/* Registration Number */}
              {organization.registration_number && (
                <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                  <p className="text-sm font-bold text-slate-600 mb-2 uppercase tracking-wider">Registration Number</p>
                  <p className="text-lg font-semibold text-slate-800">{organization.registration_number}</p>
                </div>
              )}

              {/* Created Date */}
              <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-200">
                <p className="text-sm font-bold text-slate-600 mb-2 uppercase tracking-wider">Created Date</p>
                <p className="text-lg font-semibold text-slate-800">{organization.created_at ? new Date(organization.created_at).toLocaleDateString() : 'N/A'}</p>
              </div>

              {/* Status */}
              <div className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-200">
                <p className="text-sm font-bold text-slate-600 mb-2 uppercase tracking-wider">Registration Status</p>
                <p className="text-lg font-semibold text-slate-800 capitalize">{organization.status ? organization.status.replace('_', ' ') : 'Pending'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card className="border-0 shadow-2xl hover:shadow-2xl transition-all duration-300 bg-white">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b pb-6">
            <CardTitle className="flex items-center gap-3 text-slate-800">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
                <Mail size={24} className="text-white" />
              </div>
              <span className="text-xl font-bold">Contact Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="group p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 hover:shadow-lg transition-all">
                <p className="text-sm font-bold text-slate-600 mb-3 uppercase tracking-wider flex items-center gap-2">
                  <Mail size={16} className="text-blue-600" />
                  Official Email
                </p>
                <a href={`mailto:${organization.official_email}`} className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2 group-hover:underline">
                  {organization.official_email}
                </a>
              </div>

              <div className="group p-5 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border border-emerald-200 hover:shadow-lg transition-all">
                <p className="text-sm font-bold text-slate-600 mb-3 uppercase tracking-wider flex items-center gap-2">
                  <Phone size={16} className="text-emerald-600" />
                  Official Phone
                </p>
                <a href={`tel:${organization.official_phone}`} className="text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-2 group-hover:underline">
                  {organization.official_phone}
                </a>
              </div>

              {organization.website_url && (
                <div className="group p-5 bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl border border-violet-200 hover:shadow-lg transition-all md:col-span-2">
                  <p className="text-sm font-bold text-slate-600 mb-3 uppercase tracking-wider flex items-center gap-2">
                    <Globe size={16} className="text-violet-600" />
                    Website
                  </p>
                  <a href={organization.website_url} target="_blank" rel="noopener noreferrer" className="text-violet-600 hover:text-violet-700 font-semibold flex items-center gap-2 group-hover:underline">
                    {organization.website_url}
                  </a>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Location Information */}
        <Card className="border-0 shadow-2xl hover:shadow-2xl transition-all duration-300 bg-white">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b pb-6">
            <CardTitle className="flex items-center gap-3 text-slate-800">
              <div className="p-3 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl">
                <MapPin size={24} className="text-white" />
              </div>
              <span className="text-xl font-bold">Location</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 bg-gradient-to-br from-rose-50 to-pink-50 rounded-xl border border-rose-200">
                <p className="text-sm font-bold text-slate-600 mb-3 uppercase tracking-wider">Country</p>
                <p className="text-lg font-semibold text-slate-800">{organization.country}</p>
              </div>

              <div className="p-5 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-200">
                <p className="text-sm font-bold text-slate-600 mb-3 uppercase tracking-wider">City</p>
                <p className="text-lg font-semibold text-slate-800">{organization.city}</p>
              </div>

              <div className="md:col-span-2 p-5 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl border border-indigo-200">
                <p className="text-sm font-bold text-slate-600 mb-3 uppercase tracking-wider">Address</p>
                <p className="text-lg font-semibold text-slate-800">{organization.address}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Use Case Information */}
        {organization.use_case_description && (
          <Card className="border-0 shadow-2xl hover:shadow-2xl transition-all duration-300 bg-white">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b pb-6">
              <CardTitle className="flex items-center gap-3 text-slate-800">
                <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl">
                  <FileText size={24} className="text-white" />
                </div>
                <span className="text-xl font-bold">Use Case</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 bg-white">
              <div className="p-6 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl border border-cyan-200">
                <p className="text-slate-800 leading-relaxed text-base">{organization.use_case_description}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Authorization Status */}
        <Card className="border-0 shadow-2xl hover:shadow-2xl transition-all duration-300 bg-white">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b pb-6">
            <CardTitle className="flex items-center gap-3 text-slate-800">
              <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl">
                <CheckCircle2 size={24} className="text-white" />
              </div>
              <span className="text-xl font-bold">Authorization Status</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 bg-white">
            {organization.is_authorized_representative ? (
              <div className="p-6 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border-2 border-emerald-300 flex items-start gap-4">
                <div className="p-3 bg-emerald-100 rounded-xl">
                  <CheckCircle2 size={32} className="text-emerald-600" />
                </div>
                <div>
                  <p className="font-bold text-xl text-emerald-900 mb-2">Authorized Representative</p>
                  <p className="text-base text-emerald-700">You are authorized to represent this organization</p>
                </div>
              </div>
            ) : (
              <div className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border-2 border-amber-300 flex items-start gap-4">
                <div className="p-3 bg-amber-100 rounded-xl">
                  <Clock size={32} className="text-amber-600" />
                </div>
                <div>
                  <p className="font-bold text-xl text-amber-900 mb-2">Pending Authorization</p>
                  <p className="text-base text-amber-700">Authorization status pending</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
