import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Shield, 
  Activity,
  FileText,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
  UserPlus,
  Trash2,
  Edit2,
  Sparkles,
  TrendingUp,
  AlertCircle,
  AlertTriangle,
  ExternalLink,
  Calendar,
  Award
} from 'lucide-react';
import { organizationsApi } from '@/modules/admin/features/organizations/organizations.api';
import { Organization, OrganizationStats, OrganizationMember } from '@/modules/admin/features/organizations/organizations.types';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import { cn } from '@/shared/utils/cn';
import { OrgSubNav } from './components/OrgSubNav';

export function OrganizationDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [stats, setStats] = useState<OrganizationStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'stats' | 'documents' | 'members'>('overview');

  // Member management states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<OrganizationMember | null>(null);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'verifier_staff' | 'issuer_staff' | 'manager'>('manager');
  const [editMemberRole, setEditMemberRole] = useState<'verifier_staff' | 'issuer_staff' | 'manager'>('manager');
  const [isProcessing, setIsProcessing] = useState(false);

  // Status management states
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [isSuspendDialogOpen, setIsSuspendDialogOpen] = useState(false);
  const [isReactivateDialogOpen, setIsReactivateDialogOpen] = useState(false);
  const [trustLevel, setTrustLevel] = useState<'low' | 'medium' | 'high'>('medium');
  const [actionReason, setActionReason] = useState('');

  const handleApproveStatus = async () => {
    if (!id) return;
    setIsProcessing(true);
    try {
      await organizationsApi.approveOrganization(id, trustLevel);
      toast.success(`Organization approved with ${trustLevel} trust level`);
      setIsApproveDialogOpen(false);
      loadOrganizationData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to approve organization');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectStatus = async () => {
    if (!id) return;
    if (!actionReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }
    setIsProcessing(true);
    try {
      await organizationsApi.rejectOrganization(id, actionReason);
      toast.success('Organization status updated to rejected');
      setIsRejectDialogOpen(false);
      setActionReason('');
      loadOrganizationData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to reject organization');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSuspendStatus = async () => {
    if (!id) return;
    if (!actionReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }
    setIsProcessing(true);
    try {
      await organizationsApi.suspendOrganization(id, actionReason);
      toast.success('Organization status updated to suspended');
      setIsSuspendDialogOpen(false);
      setActionReason('');
      loadOrganizationData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to suspend organization');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReactivateStatus = async () => {
    if (!id) return;
    setIsProcessing(true);
    try {
      await organizationsApi.reactivateOrganization(id);
      toast.success('Organization reactivated successfully');
      setIsReactivateDialogOpen(false);
      loadOrganizationData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to reactivate organization');
    } finally {
      setIsProcessing(false);
    }
  };

  const loadOrganizationData = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const [orgData, statsData] = await Promise.all([
        organizationsApi.getOrganizationDetails(id),
        organizationsApi.getOrganizationStats(id).catch(() => null)
      ]);
      setOrganization(orgData);
      setStats(statsData);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to load organization details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrganizationData();
  }, [id]);

  const handleAddMember = async () => {
    if (!id || !newMemberEmail.trim()) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsProcessing(true);
    try {
      await organizationsApi.addOrganizationMember(id, newMemberEmail, newMemberRole);
      toast.success('Member added successfully');
      setIsAddDialogOpen(false);
      setNewMemberEmail('');
      setNewMemberRole('manager');
      loadOrganizationData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to add member');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!id || !selectedMember) return;

    setIsProcessing(true);
    try {
      await organizationsApi.removeOrganizationMember(id, selectedMember.id.toString());
      toast.success('Member removed successfully');
      setIsRemoveDialogOpen(false);
      setSelectedMember(null);
      loadOrganizationData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to remove member');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEditRole = async () => {
    if (!id || !selectedMember) return;

    setIsProcessing(true);
    try {
      await organizationsApi.changeMemberRole(id, selectedMember.id.toString(), editMemberRole);
      toast.success('Member role updated successfully');
      setIsEditDialogOpen(false);
      setSelectedMember(null);
      loadOrganizationData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to update member role');
    } finally {
      setIsProcessing(false);
    }
  };

  const openRemoveDialog = (member: OrganizationMember) => {
    setSelectedMember(member);
    setIsRemoveDialogOpen(true);
  };

  const openEditDialog = (member: OrganizationMember) => {
    setSelectedMember(member);
    setEditMemberRole(member.role_in_org);
    setIsEditDialogOpen(true);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'manager':
        return <Badge className="bg-purple-100 text-purple-800"><Shield className="h-3 w-3 mr-1" />Manager</Badge>;
      case 'issuer_staff':
        return <Badge className="bg-blue-100 text-blue-800">Issuer Staff</Badge>;
      case 'verifier_staff':
        return <Badge className="bg-green-100 text-green-800">Verifier Staff</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  const getTrustLevelColor = (level?: string) => {
    switch (level) {
      case 'high': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-blue-100 text-blue-800';
      case 'low': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'approved': return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'pending': return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'rejected': return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      case 'suspended': return <Badge variant="destructive"><Clock className="h-3 w-3 mr-1" />Suspended</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  if (!organization) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Building2 className="h-8 w-8 text-gray-500" />
          </div>
          <p className="text-slate-600 font-medium mb-4">Organization not found</p>
          <Button onClick={() => navigate('/admin/organizations')}>
            ← Back to Organizations
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <OrgSubNav organizationName={organization?.name} />
      <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Header with Gradient */}
        <div className="relative overflow-hidden rounded-2xl bg-white border-2 border-slate-200 p-8 shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-100/50 rounded-full -ml-24 -mb-24 blur-2xl" />
          
          <div className="relative z-10">
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  <span className="text-indigo-600 text-sm font-medium">Organization Details</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
                  {organization.name}
                </h1>
                <div className="flex flex-wrap items-center gap-2">
                  {getStatusBadge(organization.status)}
                  <Badge className={cn(
                    "text-xs font-semibold",
                    organization.trust_level === 'high' ? 'bg-emerald-500 text-gray-900' :
                    organization.trust_level === 'medium' ? 'bg-indigo-500 text-gray-900' :
                    'bg-amber-500 text-gray-900'
                  )}>
                    <Shield className="h-3 w-3 mr-1" />
                    {organization.trust_level?.toUpperCase() || 'NOT SET'} TRUST
                  </Badge>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-3">
                {organization.status === 'approved' && (
                  <Button 
                    onClick={() => { setActionReason(''); setIsSuspendDialogOpen(true); }}
                    size="lg"
                    variant="outline"
                    className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 font-semibold"
                  >
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Suspend Entity
                  </Button>
                )}
                {(organization.status === 'suspended' || organization.status === 'rejected') && (
                  <Button 
                    onClick={() => setIsReactivateDialogOpen(true)}
                    size="lg"
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-600/20"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reactivate Entity
                  </Button>
                )}
                {['submitted', 'pending', 'under_review'].includes(organization.status) && (
                  <>
                    <Button 
                      onClick={() => { setTrustLevel('medium'); setIsApproveDialogOpen(true); }}
                      size="lg"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-lg shadow-emerald-600/20"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve
                    </Button>
                    <Button 
                      onClick={() => { setActionReason(''); setIsRejectDialogOpen(true); }}
                      size="lg"
                      variant="outline"
                      className="bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 font-semibold"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                  </>
                )}
                <Button 
                  onClick={loadOrganizationData}
                  size="lg"
                  variant="outline"
                  className="bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Card className="border-0 shadow-lg !bg-white">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
            <div className="flex items-center gap-3 overflow-x-auto">
              {[
                { id: 'overview', label: 'Overview', icon: Building2 },
                { id: 'stats', label: 'Statistics', icon: Activity },
                { id: 'documents', label: 'Documents', icon: FileText, count: organization.documents?.length },
                { id: 'members', label: 'Members', icon: Users, count: organization.members?.length }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg transition-all whitespace-nowrap",
                    activeTab === tab.id
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="font-semibold text-sm">{tab.label}</span>
                  {tab.count !== undefined && (
                    <Badge variant="outline" className="text-xs">{tab.count || 0}</Badge>
                  )}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="p-6">
            
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Organization Info */}
                  <Card className="border-0 shadow-md !bg-white">
                    <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <Building2 className="h-5 w-5 text-indigo-600" />
                        Organization Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4 !bg-white">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-gray-400 text-xs font-bold uppercase">Organization Name</Label>
                          <p className="font-semibold text-slate-800 mt-1">{organization.name}</p>
                        </div>
                        <div>
                          <Label className="text-gray-400 text-xs font-bold uppercase">Type</Label>
                          <p className="font-semibold text-slate-800 mt-1">{organization.organization_type || 'Not specified'}</p>
                        </div>
                        <div>
                          <Label className="text-gray-400 text-xs font-bold uppercase">Official Email</Label>
                          <p className="flex items-center gap-2 text-sm text-slate-700 mt-1">
                            <Mail className="h-4 w-4 text-gray-500" />
                            {organization.official_email || 'Not provided'}
                          </p>
                        </div>
                        <div>
                          <Label className="text-gray-400 text-xs font-bold uppercase">Official Phone</Label>
                          <p className="flex items-center gap-2 text-sm text-slate-700 mt-1">
                            <Phone className="h-4 w-4 text-gray-500" />
                            {organization.official_phone || 'Not provided'}
                          </p>
                        </div>
                        <div>
                          <Label className="text-gray-400 text-xs font-bold uppercase">Location</Label>
                          <p className="flex items-center gap-2 text-sm text-slate-700 mt-1">
                            <MapPin className="h-4 w-4 text-gray-500" />
                            {organization.city && organization.country 
                              ? `${organization.city}, ${organization.country}` 
                              : 'Not provided'}
                          </p>
                        </div>
                        <div>
                          <Label className="text-gray-400 text-xs font-bold uppercase">Status</Label>
                          <div className="mt-1">{getStatusBadge(organization.status)}</div>
                        </div>
                      </div>
                      {organization.address && (
                        <div>
                          <Label className="text-gray-400 text-xs font-bold uppercase">Address</Label>
                          <p className="text-sm text-slate-700 mt-1">{organization.address}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Application Info */}
                  <Card className="border-0 shadow-md !bg-white">
                    <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <FileText className="h-5 w-5 text-indigo-600" />
                        Application Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4 !bg-white">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-gray-400 text-xs font-bold uppercase">Application Submitted</Label>
                          <p className="text-sm text-slate-700 mt-1 flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-500" />
                            {organization.created_at ? new Date(organization.created_at).toLocaleDateString() : 'N/A'}
                          </p>
                        </div>
                        <div>
                          <Label className="text-gray-400 text-xs font-bold uppercase">Application Reviewed</Label>
                          <p className="text-sm text-slate-700 mt-1">
                            {organization.application_reviewed_at ? new Date(organization.application_reviewed_at).toLocaleDateString() : 'Pending'}
                          </p>
                        </div>
                        <div>
                          <Label className="text-gray-400 text-xs font-bold uppercase">Reviewed By</Label>
                          <p className="text-sm text-slate-700 mt-1">{organization.reviewed_by || 'Pending'}</p>
                        </div>
                        <div>
                          <Label className="text-gray-400 text-xs font-bold uppercase">Trust Level</Label>
                          <p className="font-semibold text-slate-800 mt-1 capitalize">{organization.trust_level || 'Not set'}</p>
                        </div>
                      </div>
                      {organization.rejection_reason && (
                        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg">
                          <Label className="text-rose-700 text-xs font-bold uppercase">Rejection Reason</Label>
                          <p className="text-sm text-rose-600 mt-1">{organization.rejection_reason}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Members Summary */}
                <Card className="border-0 shadow-md !bg-white">
                  <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Users className="h-5 w-5 text-indigo-600" />
                      Members ({organization.members?.length || 0})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 !bg-white">
                    {organization.members && organization.members.length > 0 ? (
                      <div className="grid gap-3">
                        {organization.members.map((member) => (
                          <div
                            key={member.id}
                            className="p-4 border-2 border-slate-200 rounded-xl hover:border-indigo-300 transition-all bg-white"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-indigo-100 rounded-lg">
                                  <Mail className="w-4 h-4 text-indigo-600" />
                                </div>
                                <div>
                                  <p className="font-semibold text-slate-800">{member.user_email}</p>
                                  <p className="text-xs text-gray-400">Joined {new Date(member.joined_at).toLocaleDateString()}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {getRoleBadge(member.role_in_org)}
                                <Badge variant={member.is_active ? 'default' : 'secondary'} className="text-xs">
                                  {member.is_active ? 'Active' : 'Inactive'}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Users className="h-8 w-8 text-gray-500" />
                        </div>
                        <p className="text-slate-600 font-medium mb-1">No members found</p>
                        <p className="text-sm text-gray-400">Add members to get started</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Statistics Tab */}
            {activeTab === 'stats' && (
              <div className="space-y-6">
                {stats ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-indigo-50/50">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                      <CardContent className="p-6 relative z-10">
                        <div className="flex items-start justify-between mb-4">
                          <div className="p-3 bg-indigo-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                            <FileText className="w-6 h-6 text-indigo-600" />
                          </div>
                          <TrendingUp className="w-5 h-5 text-emerald-500" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-slate-600">Credentials Issued</p>
                          <p className="text-3xl font-bold text-slate-800">{stats.total_issued || 0}</p>
                          <p className="text-xs text-gray-400">Total issued</p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-emerald-50/50">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                      <CardContent className="p-6 relative z-10">
                        <div className="flex items-start justify-between mb-4">
                          <div className="p-3 bg-emerald-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                            <CheckCircle className="w-6 h-6 text-emerald-600" />
                          </div>
                          <Badge className="bg-emerald-100 text-emerald-700 border-0">Active</Badge>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-slate-600">Credentials Verified</p>
                          <p className="text-3xl font-bold text-slate-800">{stats.total_verified || 0}</p>
                          <p className="text-xs text-gray-400">Total verified</p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-rose-50/50">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                      <CardContent className="p-6 relative z-10">
                        <div className="flex items-start justify-between mb-4">
                          <div className="p-3 bg-rose-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                            <XCircle className="w-6 h-6 text-rose-600" />
                          </div>
                          <AlertCircle className="w-5 h-5 text-rose-500" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-slate-600">Credentials Revoked</p>
                          <p className="text-3xl font-bold text-slate-800">{stats.total_revoked || 0}</p>
                          <p className="text-xs text-gray-400">Total revoked</p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-violet-50/50">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
                      <CardContent className="p-6 relative z-10">
                        <div className="flex items-start justify-between mb-4">
                          <div className="p-3 bg-violet-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                            <Award className="w-6 h-6 text-violet-600" />
                          </div>
                          <Badge className="bg-violet-100 text-violet-700 border-0">{stats.active_schemas || 0}</Badge>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-slate-600">Active Schemas</p>
                          <p className="text-3xl font-bold text-slate-800">{stats.active_schemas || 0}</p>
                          <p className="text-xs text-gray-400">Schema templates</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Activity className="h-8 w-8 text-gray-500" />
                    </div>
                    <p className="text-slate-600 font-medium mb-1">No statistics available</p>
                    <p className="text-sm text-gray-400">Statistics will appear once the organization starts activity</p>
                  </div>
                )}
              </div>
            )}

            {/* Documents Tab */}
            {activeTab === 'documents' && (
              <div className="space-y-4">
                {organization.documents && organization.documents.length > 0 ? (
                  organization.documents.map((doc) => (
                    <Card key={doc.id} className="border-0 shadow-md">
                      <CardContent className="p-6">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-4">
                            <div className="p-3 bg-indigo-100 rounded-xl">
                              <FileText className="h-6 w-6 text-indigo-600" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-800 uppercase">{doc.document_type}</p>
                              <p className="text-sm text-slate-600">{doc.file_name}</p>
                              <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Uploaded: {new Date(doc.uploaded_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge variant={doc.is_verified ? 'default' : 'secondary'} className={cn(
                              doc.is_verified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                            )}>
                              {doc.is_verified ? (
                                <><CheckCircle className="h-3 w-3 mr-1" />Verified</>
                              ) : (
                                <><Clock className="h-3 w-3 mr-1" />Pending</>
                              )}
                            </Badge>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-10 px-4 rounded-xl border-indigo-200 text-indigo-700 hover:bg-indigo-50 font-semibold"
                              onClick={() => {
                                const backendBase = import.meta.env.VITE_API_URL || 'http://localhost:8000';
                                const url = doc.file_url.startsWith('http') 
                                  ? doc.file_url 
                                  : `${backendBase}${doc.file_url}`;
                                window.open(url, '_blank');
                              }}
                            >
                              <ExternalLink className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <FileText className="h-8 w-8 text-gray-500" />
                    </div>
                    <p className="text-slate-600 font-medium mb-1">No documents uploaded</p>
                    <p className="text-sm text-gray-400">Documents will appear here once uploaded</p>
                  </div>
                )}
              </div>
            )}

            {/* Members Tab */}
            {activeTab === 'members' && (
              <div className="space-y-6">
                <Card className="border-0 shadow-md">
                  <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <Users className="h-5 w-5 text-indigo-600" />
                        Organization Members
                      </CardTitle>
                      <Button onClick={() => setIsAddDialogOpen(true)} className="bg-indigo-600 hover:bg-indigo-700">
                        <UserPlus className="h-4 w-4 mr-2" />
                        Add Member
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    {(organization.members || []).length === 0 ? (
                      <div className="text-center py-12">
                        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Users className="h-8 w-8 text-gray-500" />
                        </div>
                        <p className="text-slate-600 font-medium mb-1">No members found</p>
                        <p className="text-sm text-gray-400 mb-4">Add members to get started</p>
                        <Button onClick={() => setIsAddDialogOpen(true)} className="bg-indigo-600 hover:bg-indigo-700">
                          <UserPlus className="h-4 w-4 mr-2" />
                          Add First Member
                        </Button>
                      </div>
                    ) : (
                      <div className="grid gap-3">
                        {(organization.members || []).map((member) => (
                          <div
                            key={member.id}
                            className="p-4 border-2 border-slate-200 rounded-xl hover:border-indigo-300 transition-all bg-white"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3 flex-1">
                                <div className="p-2 bg-indigo-100 rounded-lg">
                                  <Mail className="w-4 h-4 text-indigo-600" />
                                </div>
                                <div className="flex-1">
                                  <p className="font-semibold text-slate-800">{member.user_email}</p>
                                  <p className="text-xs text-gray-400">Joined {new Date(member.joined_at).toLocaleDateString()}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                {getRoleBadge(member.role_in_org)}
                                {member.is_active ? (
                                  <Badge className="bg-emerald-100 text-emerald-700">
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                    Active
                                  </Badge>
                                ) : (
                                  <Badge variant="secondary">
                                    <XCircle className="h-3 w-3 mr-1" />
                                    Inactive
                                  </Badge>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                                  onClick={() => openRemoveDialog(member)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Member Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add Staff Member</DialogTitle>
            <DialogDescription>
              Add a new staff member to <strong>{organization.name}</strong>. This allows the user to act as an issuer or verifier on behalf of the organization.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="staff@example.com"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setNewMemberRole('manager')}
                  className={`p-3 border-2 rounded-lg text-center transition-all ${
                    newMemberRole === 'manager'
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Shield className="h-5 w-5 mx-auto mb-1 text-purple-500" />
                  <div className="text-sm font-medium">Manager</div>
                </button>
                <button
                  type="button"
                  onClick={() => setNewMemberRole('issuer_staff')}
                  className={`p-3 border-2 rounded-lg text-center transition-all ${
                    newMemberRole === 'issuer_staff'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Users className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                  <div className="text-sm font-medium">Issuer</div>
                </button>
                <button
                  type="button"
                  onClick={() => setNewMemberRole('verifier_staff')}
                  className={`p-3 border-2 rounded-lg text-center transition-all ${
                    newMemberRole === 'verifier_staff'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Users className="h-5 w-5 mx-auto mb-1 text-green-500" />
                  <div className="text-sm font-medium">Verifier</div>
                </button>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              <p><strong>Manager:</strong> Full access to manage organization</p>
              <p><strong>Issuer Staff:</strong> Can issue credentials</p>
              <p><strong>Verifier Staff:</strong> Can verify credentials</p>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button onClick={handleAddMember} disabled={isProcessing} className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700">
              {isProcessing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Member
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove Member Dialog */}
      <Dialog open={isRemoveDialogOpen} onOpenChange={setIsRemoveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Member</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove <strong>{selectedMember?.user_email}</strong> from this organization?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRemoveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRemoveMember} disabled={isProcessing} className="bg-rose-600 hover:bg-rose-700">
              {isProcessing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Removing...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Remove
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Member Role</DialogTitle>
            <DialogDescription>
              Change the role for <strong>{selectedMember?.user_email}</strong>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Role</Label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setEditMemberRole('manager')}
                  className={`p-3 border-2 rounded-lg text-center transition-all ${
                    editMemberRole === 'manager'
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Shield className="h-5 w-5 mx-auto mb-1 text-purple-500" />
                  <div className="text-sm font-medium">Manager</div>
                </button>
                <button
                  type="button"
                  onClick={() => setEditMemberRole('issuer_staff')}
                  className={`p-3 border-2 rounded-lg text-center transition-all ${
                    editMemberRole === 'issuer_staff'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Users className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                  <div className="text-sm font-medium">Issuer</div>
                </button>
                <button
                  type="button"
                  onClick={() => setEditMemberRole('verifier_staff')}
                  className={`p-3 border-2 rounded-lg text-center transition-all ${
                    editMemberRole === 'verifier_staff'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Users className="h-5 w-5 mx-auto mb-1 text-green-500" />
                  <div className="text-sm font-medium">Verifier</div>
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditRole} disabled={isProcessing} className="bg-indigo-600 hover:bg-indigo-700">
              {isProcessing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Edit2 className="h-4 w-4 mr-2" />
                  Update Role
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Dialog */}
      <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Confirm Accreditation</DialogTitle>
            <DialogDescription>
              You are about to authorize <strong>{organization?.name}</strong> as a trusted entity.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Assigned Trust Profile</Label>
            <div className="grid grid-cols-1 gap-2">
              {[
                { id: 'high', label: 'HIGH TRUST', sub: 'National Auth / University', color: 'text-emerald-600 bg-emerald-50 border-emerald-500' },
                { id: 'medium', label: 'MEDIUM TRUST', sub: 'Verified Corporate / NGO', color: 'text-indigo-600 bg-indigo-50 border-indigo-500' },
                { id: 'low', label: 'BASIC TRUST', sub: 'Restricted Capabilities', color: 'text-slate-600 bg-slate-50 border-slate-500' },
              ].map((level) => (
                <button
                  key={level.id}
                  onClick={() => setTrustLevel(level.id as any)}
                  className={`p-3 border-2 rounded-xl text-left transition-all ${
                    trustLevel === level.id
                      ? level.color
                      : 'border-gray-100 hover:border-gray-200 bg-white'
                  }`}
                >
                  <div className="font-bold text-sm">{level.label}</div>
                  <div className="text-xs text-gray-400">{level.sub}</div>
                </button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsApproveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleApproveStatus} disabled={isProcessing} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
              {isProcessing ? 'Processing...' : 'Approve & Activate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Reject Application</DialogTitle>
            <DialogDescription>
              Please specify the reason for rejecting <strong>{organization?.name}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="reject-reason">Rejection Reason</Label>
              <Input
                id="reject-reason"
                placeholder="e.g. Incomplete documentation, mismatch in official name"
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRejectStatus} disabled={isProcessing}>
              {isProcessing ? 'Processing...' : 'Confirm Rejection'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Suspend Dialog */}
      <Dialog open={isSuspendDialogOpen} onOpenChange={setIsSuspendDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Suspend Organization</DialogTitle>
            <DialogDescription>
              Provide the suspension reason for <strong>{organization?.name}</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="suspend-reason">Suspension Reason</Label>
              <Input
                id="suspend-reason"
                placeholder="e.g. Expired credentials, compliance breach"
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSuspendDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleSuspendStatus} disabled={isProcessing}>
              {isProcessing ? 'Processing...' : 'Confirm Suspension'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reactivate Dialog */}
      <Dialog open={isReactivateDialogOpen} onOpenChange={setIsReactivateDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Reactivate Organization</DialogTitle>
            <DialogDescription>
              Are you sure you want to reactivate <strong>{organization?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 text-sm text-gray-500 leading-relaxed">
            Reactivating will return the organization to review status and require a new accreditation decision.
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReactivateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleReactivateStatus} disabled={isProcessing} className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold">
              {isProcessing ? 'Processing...' : 'Reactivate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
