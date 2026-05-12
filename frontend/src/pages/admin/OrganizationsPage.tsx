import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Clock, CheckCircle, XCircle, Building2, Tag, Mail, Phone,
  Search, Eye, MapPin, ArrowRight, Filter, Users, Shield,
  AlertCircle, Loader2
} from 'lucide-react';
import { useOrganizations } from '@/modules/admin/features/organizations/organizations.hook';
import { Loader } from '@/shared/components/Loader';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  draft: { label: 'Draft', color: 'text-gray-600', bg: 'bg-gray-100', icon: Clock },
  account_creation: { label: 'Account Created', color: 'text-blue-600', bg: 'bg-blue-100', icon: Users },
  org_details: { label: 'Org Details', color: 'text-blue-600', bg: 'bg-blue-100', icon: Building2 },
  use_case: { label: 'Use Case', color: 'text-indigo-600', bg: 'bg-indigo-100', icon: Tag },
  authorization: { label: 'Authorization', color: 'text-purple-600', bg: 'bg-purple-100', icon: Shield },
  submitted: { label: 'Submitted', color: 'text-amber-700', bg: 'bg-amber-100', icon: Clock },
  pending: { label: 'Pending', color: 'text-amber-700', bg: 'bg-amber-100', icon: Clock },
  under_review: { label: 'Under Review', color: 'text-orange-600', bg: 'bg-orange-100', icon: Eye },
  verified: { label: 'Verified', color: 'text-teal-600', bg: 'bg-teal-100', icon: CheckCircle },
  approved: { label: 'Approved', color: 'text-emerald-700', bg: 'bg-emerald-100', icon: CheckCircle },
  rejected: { label: 'Rejected', color: 'text-rose-700', bg: 'bg-rose-100', icon: XCircle },
  suspended: { label: 'Suspended', color: 'text-red-600', bg: 'bg-red-100', icon: AlertCircle },
  sandbox_enabled: { label: 'Sandbox', color: 'text-cyan-700', bg: 'bg-cyan-100', icon: Shield },
  production_enabled: { label: 'Production', color: 'text-green-700', bg: 'bg-green-100', icon: CheckCircle },
};

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'submitted', label: 'Submitted' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'draft', label: 'Draft' },
];

export function AdminOrganizationsPage() {
  const navigate = useNavigate();
  const {
    organizations, allOrganizations, isLoading,
    statusFilter, setStatusFilter,
    approveOrganization, rejectOrganization, reload
  } = useOrganizations();

  const [searchQuery, setSearchQuery] = useState('');
  const [quickApproveOrg, setQuickApproveOrg] = useState<any>(null);
  const [quickRejectOrg, setQuickRejectOrg] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const filteredOrgs = organizations.filter(org =>
    org.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    org.official_email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    org.organization_type_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    org.created_by_email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status] || { label: status, color: 'text-gray-600', bg: 'bg-gray-100', icon: Clock };
  };

  const handleQuickApprove = async () => {
    if (!quickApproveOrg) return;
    setIsProcessing(true);
    try {
      await approveOrganization(quickApproveOrg.id, 'medium');
      setQuickApproveOrg(null);
    } catch (e) {
      // Error already handled by hook
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickReject = async () => {
    if (!quickRejectOrg || !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    setIsProcessing(true);
    try {
      await rejectOrganization(quickRejectOrg.id, rejectionReason);
      setQuickRejectOrg(null);
      setRejectionReason('');
    } catch (e) {
      // Error already handled by hook
    } finally {
      setIsProcessing(false);
    }
  };

  // Count organizations per status
  const statusCounts = {
    all: allOrganizations.length,
    submitted: allOrganizations.filter(o => o.status === 'submitted').length,
    approved: allOrganizations.filter(o => o.status === 'approved').length,
    rejected: allOrganizations.filter(o => o.status === 'rejected').length,
    draft: allOrganizations.filter(o => ['draft', 'account_creation', 'org_details', 'use_case', 'authorization'].includes(o.status)).length,
  };

  if (isLoading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-8 lg:p-10">
      <div className="max-w-[1400px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Organization Management</h1>
            <p className="text-slate-600 mt-1">Review, approve, and manage organization applications</p>
          </div>
          <Button variant="outline" onClick={reload} className="w-fit">
            <Loader2 className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border border-slate-200 shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center">
                <Building2 className="h-7 w-7 mx-auto mb-2 text-slate-600" />
                <p className="text-3xl font-bold text-slate-900">{allOrganizations.length}</p>
                <p className="text-sm text-slate-600">Total</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-amber-200 shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center">
                <Clock className="h-7 w-7 mx-auto mb-2 text-amber-600" />
                <p className="text-3xl font-bold text-amber-600">{statusCounts.submitted}</p>
                <p className="text-sm text-slate-600">Submitted</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-emerald-200 shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center">
                <CheckCircle className="h-7 w-7 mx-auto mb-2 text-emerald-600" />
                <p className="text-3xl font-bold text-emerald-600">{statusCounts.approved}</p>
                <p className="text-sm text-slate-600">Approved</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-rose-200 shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center">
                <XCircle className="h-7 w-7 mx-auto mb-2 text-rose-600" />
                <p className="text-3xl font-bold text-rose-600">{statusCounts.rejected}</p>
                <p className="text-sm text-slate-600">Rejected</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tabs + Search */}
        <Card className="border border-slate-200 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Filter Tabs */}
              <div className="flex gap-2 flex-wrap">
                {FILTER_TABS.map(tab => (
                  <Button
                    key={tab.key}
                    variant={statusFilter === tab.key ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setStatusFilter(tab.key)}
                    className={statusFilter === tab.key ? 'bg-indigo-600 hover:bg-indigo-700' : ''}
                  >
                    <Filter className="w-3 h-3 mr-1" />
                    {tab.label}
                    <Badge variant="secondary" className="ml-1 text-xs px-1.5 py-0">
                      {statusCounts[tab.key as keyof typeof statusCounts] ?? 0}
                    </Badge>
                  </Button>
                ))}
              </div>
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  placeholder="Search by name, email, type..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Organizations Table */}
        <Card className="border border-slate-200 shadow-sm">
          <CardHeader className="border-b border-slate-100 bg-slate-50">
            <CardTitle className="text-slate-900">
              Organizations ({filteredOrgs.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {filteredOrgs.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No organizations found</p>
                <p className="text-sm text-slate-400 mt-1">
                  {searchQuery ? 'Try a different search term' : 'No registrations yet'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredOrgs.map((org) => {
                  const config = getStatusConfig(org.status);
                  const StatusIcon = config.icon;
                  const isActionable = ['submitted', 'pending', 'under_review', 'verified'].includes(org.status);

                  return (
                    <div
                      key={org.id}
                      className="p-4 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        {/* Left: Info */}
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <div className={`p-2 rounded-lg ${config.bg} flex-shrink-0`}>
                            <StatusIcon className={`h-5 w-5 ${config.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-semibold text-slate-900 truncate">{org.name}</p>
                              <Badge className={`${config.bg} ${config.color} border-0 text-xs`}>
                                {config.label}
                              </Badge>
                              {org.registration_role && (
                                <Badge variant="outline" className="text-xs capitalize">
                                  {org.registration_role}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-sm text-slate-500 flex-wrap">
                              {org.organization_type_name && org.organization_type_name !== 'N/A' && (
                                <span className="flex items-center gap-1">
                                  <Tag className="w-3 h-3" />
                                  {org.organization_type_name}
                                </span>
                              )}
                              {org.official_email && (
                                <span className="flex items-center gap-1 truncate">
                                  <Mail className="w-3 h-3 flex-shrink-0" />
                                  {org.official_email}
                                </span>
                              )}
                              {org.country && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {org.city ? `${org.city}, ` : ''}{org.country}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                              {(org as any).created_by_email && (org as any).created_by_email !== 'N/A' && (
                                <span>By: {(org as any).created_by_email}</span>
                              )}
                              <span>
                                {new Date(org.created_at).toLocaleDateString('en-US', {
                                  year: 'numeric', month: 'short', day: 'numeric'
                                })}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/admin/organizations/${org.id}/review`)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                          {isActionable && (
                            <>
                              <Button
                                size="sm"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setQuickApproveOrg(org);
                                }}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setQuickRejectOrg(org);
                                }}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Approve Dialog */}
      <Dialog open={!!quickApproveOrg} onOpenChange={() => setQuickApproveOrg(null)}>
        <DialogContent className="sm:max-w-[450px] bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-700">
              <CheckCircle className="w-5 h-5" />
              Approve Organization
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-4">
            <p className="text-slate-700">
              Are you sure you want to approve <strong>{quickApproveOrg?.name}</strong>?
            </p>
            <div className="text-sm text-slate-500 bg-emerald-50 p-3 rounded-lg">
              <p className="font-medium text-emerald-800 mb-1">This will:</p>
              <ul className="list-disc list-inside space-y-1 text-emerald-700">
                <li>Activate the organization</li>
                <li>Generate API credentials</li>
                <li>Allow members to access the portal</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQuickApproveOrg(null)}>Cancel</Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleQuickApprove}
              disabled={isProcessing}
            >
              {isProcessing ? 'Approving...' : 'Confirm Approve'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Quick Reject Dialog */}
      <Dialog open={!!quickRejectOrg} onOpenChange={() => { setQuickRejectOrg(null); setRejectionReason(''); }}>
        <DialogContent className="sm:max-w-[450px] bg-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-rose-700">
              <XCircle className="w-5 h-5" />
              Reject Organization
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-slate-700">
              Reject <strong>{quickRejectOrg?.name}</strong>?
            </p>
            <div className="space-y-2">
              <Label>Rejection Reason *</Label>
              <Textarea
                placeholder="Explain why this application is being rejected..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setQuickRejectOrg(null); setRejectionReason(''); }}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={handleQuickReject}
              disabled={isProcessing || !rejectionReason.trim()}
            >
              {isProcessing ? 'Rejecting...' : 'Confirm Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
