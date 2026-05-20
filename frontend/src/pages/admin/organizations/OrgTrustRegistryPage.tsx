import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ShieldCheck,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Award,
  Building2,
  Hash,
  Calendar,
  RefreshCw,
  Fingerprint,
  Activity,
} from 'lucide-react';
import { organizationsApi } from '@/modules/admin/features/organizations/organizations.api';
import { Organization } from '@/modules/admin/features/organizations/organizations.types';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import { OrgSubNav } from './components/OrgSubNav';
import { cn } from '@/shared/utils/cn';

interface TrustEntry {
  id: string;
  organization: string;
  organization_name: string;
  issuer_did: string;
  status: string;
  accreditation_type: string;
  accreditation_level: number;
  trust_score: number;
  valid_from: string;
  valid_until: string;
  is_valid: boolean;
  is_expired: boolean;
  accreditation_notes: string;
  created_at: string;
}

export function OrgTrustRegistryPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [trustEntries, setTrustEntries] = useState<TrustEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    loadData();
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const [orgData, trustData] = await Promise.all([
        organizationsApi.getOrganizationDetails(id),
        organizationsApi.getOrganizationTrustRegistry(id),
      ]);
      setOrganization(orgData);
      setTrustEntries(Array.isArray(trustData) ? trustData : trustData?.results || []);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to load trust registry data');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><CheckCircle className="h-3 w-3 mr-1 inline" />Approved</Badge>;
      case 'pending':
        return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><Clock className="h-3 w-3 mr-1 inline" />Pending</Badge>;
      case 'rejected':
        return <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><XCircle className="h-3 w-3 mr-1 inline" />Rejected</Badge>;
      case 'suspended':
        return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><AlertTriangle className="h-3 w-3 mr-1 inline" />Suspended</Badge>;
      case 'expired':
        return <Badge className="bg-slate-500/10 text-gray-500 border-slate-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><Clock className="h-3 w-3 mr-1 inline" />Expired</Badge>;
      default:
        return <Badge variant="outline" className="text-[10px] font-semibold">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <OrgSubNav organizationName={organization?.name} />
        <div className="flex items-center justify-center py-20">
          <Loader />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <OrgSubNav organizationName={organization?.name} />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-500" />
              <h2 className="text-lg font-bold text-gray-900">Trust Registry</h2>
            </div>
            <p className="text-sm text-gray-500">
              Accreditation and authorization records for this organization.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={loadData}
            className="h-10 px-5 rounded-xl border-gray-200 bg-white text-gray-600 hover:bg-gray-50 font-semibold text-xs"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Records', val: trustEntries.length, icon: ShieldCheck, color: 'indigo' },
            { label: 'Active', val: trustEntries.filter(e => e.status === 'approved').length, icon: Activity, color: 'emerald' },
            { label: 'Pending', val: trustEntries.filter(e => e.status === 'pending').length, icon: Clock, color: 'amber' },
            { label: 'Suspended/Expired', val: trustEntries.filter(e => ['suspended', 'expired', 'rejected'].includes(e.status)).length, icon: XCircle, color: 'rose' },
          ].map((stat, i) => (
            <div key={i} className="p-5 rounded-xl bg-white border border-gray-100 hover:border-gray-200 transition-all shadow-sm">
              <div className="space-y-1.5">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.val}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Entries List */}
        <div className="grid grid-cols-1 gap-4">
          {trustEntries.length === 0 ? (
            <div className="py-20 text-center space-y-4 bg-white/80 rounded-2xl border-2 border-dashed border-gray-100">
              <div className="h-16 w-16 rounded-xl bg-gray-50 flex items-center justify-center mx-auto text-slate-700">
                <ShieldCheck size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-gray-900">No Trust Records</h3>
                <p className="text-gray-400 text-sm max-w-sm mx-auto font-normal">
                  Trust registry entries will be automatically created when the organization is approved.
                </p>
              </div>
            </div>
          ) : (
            trustEntries.map((entry) => (
              <div key={entry.id} className="group">
                <Card className="bg-white/80 border border-gray-100 rounded-2xl shadow-sm transition-all group-hover:translate-y-[-1px]">
                  <CardContent className="p-5">
                    <div className="flex flex-col xl:flex-row items-center justify-between gap-6">
                      <div className="flex flex-col md:flex-row items-center gap-5 flex-1 w-full min-w-0">
                        <div className="h-14 w-14 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 flex-shrink-0">
                          <ShieldCheck size={24} />
                        </div>
                        <div className="space-y-2 flex-1 text-center md:text-left min-w-0">
                          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                            <h3 className="text-sm font-semibold text-gray-900">{entry.organization_name}</h3>
                            {getStatusBadge(entry.status)}
                          </div>
                          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-gray-500 font-normal">
                            <span className="flex items-center gap-1.5">
                              <Hash className="w-3.5 h-3.5 text-indigo-400" />
                              {entry.issuer_did ? entry.issuer_did.substring(0, 25) + '...' : '—'}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Award className="w-3.5 h-3.5 text-indigo-400" />
                              Level {entry.accreditation_level} · {entry.accreditation_type}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                              {entry.valid_from ? new Date(entry.valid_from).toLocaleDateString() : '—'} → {entry.valid_until ? new Date(entry.valid_until).toLocaleDateString() : '∞'}
                            </span>
                          </div>
                          <div className="flex items-center justify-center md:justify-start gap-2 text-[10px] font-semibold text-gray-400">
                            <span>Trust Score: {(entry.trust_score * 100).toFixed(0)}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}