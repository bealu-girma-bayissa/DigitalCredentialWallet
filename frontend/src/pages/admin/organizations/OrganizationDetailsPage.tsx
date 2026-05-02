import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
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
  Edit2
} from 'lucide-react';
import { organizationsApi } from '@/modules/admin/features/organizations/organizations.api';
import { Organization, OrganizationStats, OrganizationMember } from '@/modules/admin/features/organizations/organizations.types';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';

export function OrganizationDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [stats, setStats] = useState<OrganizationStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Member management states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<OrganizationMember | null>(null);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'verifier_staff' | 'issuer_staff' | 'manager'>('manager');
  const [editMemberRole, setEditMemberRole] = useState<'verifier_staff' | 'issuer_staff' | 'manager'>('manager');
  const [isProcessing, setIsProcessing] = useState(false);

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
    return <Loader fullScreen />;
  }

  if (!organization) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="text-center py-12">
          <p className="text-gray-500">Organization not found</p>
          <Button onClick={() => navigate('/admin/organizations')} className="mt-4">
            Back to Organizations
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <Button variant="ghost" onClick={() => navigate('/admin/organizations')} className="mb-4 pl-0 hover:bg-transparent hover:text-primary">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Organizations
        </Button>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">{organization.name}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {getStatusBadge(organization.status)}
              <Badge className={getTrustLevelColor(organization.trust_level)}>
                <Shield className="h-3 w-3 mr-1" />
                {organization.trust_level?.toUpperCase() || 'NOT SET'} TRUST
              </Badge>
            </div>
          </div>
          <Button variant="outline" onClick={loadOrganizationData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="flex flex-wrap">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="members">
            Members 
            <Badge variant="secondary" className="ml-2 bg-gray-100 text-gray-900 border border-gray-200">
              {organization.members?.length || 0}
            </Badge>
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {/* Organization Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Building2 className="h-5 w-5" />
                  Organization Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-500">Organization Name</Label>
                    <p className="font-medium">{organization.name}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Type</Label>
                    <p>{organization.organization_type || 'Not specified'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Official Email</Label>
                    <p className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-gray-400" />
                      {organization.official_email || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Official Phone</Label>
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-gray-400" />
                      {organization.official_phone || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Location</Label>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      {organization.city && organization.country 
                        ? `${organization.city}, ${organization.country}` 
                        : 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Status</Label>
                    <div className="mt-1">{getStatusBadge(organization.status)}</div>
                  </div>
                </div>
                {organization.address && (
                  <div>
                    <Label className="text-gray-500">Address</Label>
                    <p>{organization.address}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Application Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <FileText className="h-5 w-5" />
                  Application Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-500">Application Submitted</Label>
                    <p>{organization.created_at ? new Date(organization.created_at).toLocaleString() : 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Application Reviewed</Label>
                    <p>{organization.application_reviewed_at ? new Date(organization.application_reviewed_at).toLocaleString() : 'Pending'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Reviewed By</Label>
                    <p>{organization.reviewed_by || 'Pending'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Trust Level</Label>
                    <p className="font-medium capitalize">{organization.trust_level || 'Not set'}</p>
                  </div>
                </div>
                {organization.rejection_reason && (
                  <div>
                    <Label className="text-gray-500">Rejection Reason</Label>
                    <p className="text-red-600">{organization.rejection_reason}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Members Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <Users className="h-5 w-5" />
                Members ({organization.members?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {organization.members && organization.members.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {organization.members.map((member) => (
                        <tr key={member.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">{member.user_email}</td>
                          <td className="px-4 py-3 text-sm text-gray-900 capitalize">{member.role_in_org?.replace('_', ' ')}</td>
                          <td className="px-4 py-3">
                            <Badge variant={member.is_active ? 'default' : 'secondary'}>
                              {member.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">
                            {new Date(member.joined_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">No members found</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Statistics Tab */}
        <TabsContent value="stats">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <Activity className="h-5 w-5" />
                Organization Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl sm:text-3xl font-bold text-blue-600">{stats.total_issued || 0}</p>
                    <p className="text-sm text-gray-600 mt-1">Credentials Issued</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-2xl sm:text-3xl font-bold text-green-600">{stats.total_verified || 0}</p>
                    <p className="text-sm text-gray-600 mt-1">Credentials Verified</p>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <p className="text-2xl sm:text-3xl font-bold text-red-600">{stats.total_revoked || 0}</p>
                    <p className="text-sm text-gray-600 mt-1">Credentials Revoked</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <p className="text-2xl sm:text-3xl font-bold text-purple-600">{stats.active_schemas || 0}</p>
                    <p className="text-sm text-gray-600 mt-1">Active Schemas</p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Activity className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No statistics available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <FileText className="h-5 w-5" />
                Verification Documents ({organization.documents?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {organization.documents && organization.documents.length > 0 ? (
                <div className="space-y-4">
                  {organization.documents.map((doc) => (
                    <div key={doc.id} className="border rounded-lg p-4">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <FileText className="h-5 w-5 text-gray-400 mt-1" />
                          <div>
                            <p className="font-medium">{doc.document_type.toUpperCase()}</p>
                            <p className="text-sm text-gray-500">{doc.file_name}</p>
                            <p className="text-xs text-gray-400">
                              Uploaded: {new Date(doc.uploaded_at).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <Badge variant={doc.is_verified ? 'default' : 'secondary'}>
                          {doc.is_verified ? (
                            <><CheckCircle className="h-3 w-3 mr-1" />Verified</>
                          ) : (
                            <><Clock className="h-3 w-3 mr-1" />Pending</>
                          )}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No documents uploaded</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="members">
          <div className="space-y-6">
      {/* Members List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Users className="h-5 w-5" />
            Organization Members
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(organization.members || []).length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No members found</p>
              <Button onClick={() => setIsAddDialogOpen(true)} className="mt-4">
                <UserPlus className="h-4 w-4 mr-2" />
                Add First Member
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Member</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Can Act</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {(organization.members || []).map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-900">{member.user_email}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        {getRoleBadge(member.role_in_org)}
                      </td>
                      <td className="px-4 py-4">
                        {member.is_active ? (
                          <Badge className="bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            <XCircle className="h-3 w-3 mr-1" />
                            Inactive
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        {member.can_act ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-gray-300" />
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-500">
                        {new Date(member.joined_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            onClick={() => openEditDialog(member)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => openRemoveDialog(member)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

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
            <Button onClick={handleAddMember} disabled={isProcessing} className="w-full sm:w-auto">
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
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
