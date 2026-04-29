import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowLeft,
  Users,
  UserPlus,
  Trash2,
  Mail,
  Shield,
  RefreshCw,
  CheckCircle,
  XCircle,
  Edit2
} from 'lucide-react';
import { organizationsApi } from '@/modules/admin/features/organizations/organizations.api';
import { Organization, OrganizationMember } from '@/modules/admin/features/organizations/organizations.types';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';

export function OrganizationMembersPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<OrganizationMember | null>(null);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'verifier_staff' | 'issuer_staff' | 'manager'>('manager');
  const [editMemberRole, setEditMemberRole] = useState<'verifier_staff' | 'issuer_staff' | 'manager'>('manager');
  const [isProcessing, setIsProcessing] = useState(false);

  const loadMembers = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const [orgData, membersData] = await Promise.all([
        organizationsApi.getOrganizationDetails(id),
        organizationsApi.listOrganizationMembers(id)
      ]);
      setOrganization(orgData);
      setMembers(membersData.members || membersData.results || membersData || []);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to load members');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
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
      loadMembers();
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
      loadMembers();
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
      loadMembers();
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

  const getRoleBadge = (role?: string) => {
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
              Members - {organization.name}
            </h1>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">
              Manage organization staff and their roles
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadMembers}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Member
            </Button>
          </div>
        </div>
      </div>

      {/* Info Card */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-gray-500" />
              <span className="font-medium">{organization.name}</span>
            </div>
            <Badge variant="outline">
              {members.length} {members.length === 1 ? 'Member' : 'Members'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Members List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Users className="h-5 w-5" />
            Organization Members
          </CardTitle>
        </CardHeader>
        <CardContent>
          {members.length === 0 ? (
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
                  {members.map((member) => (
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

      {/* Remove Member Dialog */}
      <Dialog open={isRemoveDialogOpen} onOpenChange={setIsRemoveDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-500" />
              Remove Member
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to remove <strong>{selectedMember?.user_email}</strong> from <strong>{organization.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          <div className="text-sm text-gray-600 py-4">
            <p>This action will:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Remove the member from the organization</li>
              <li>Revoke their access to issue/verify credentials</li>
              <li>Allow the user to be added again in the future</li>
            </ul>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsRemoveDialogOpen(false)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRemoveMember} disabled={isProcessing} className="w-full sm:w-auto">
              {isProcessing ? 'Removing...' : 'Remove Member'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Member Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Member Role</DialogTitle>
            <DialogDescription>
              Update the role for <strong>{selectedMember?.user_email}</strong>.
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
                  <Shield className={`mx-auto h-6 w-6 mb-2 ${editMemberRole === 'manager' ? 'text-purple-600' : 'text-gray-400'}`} />
                  <div className="font-medium text-sm">Manager</div>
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
                  <Users className={`mx-auto h-6 w-6 mb-2 ${editMemberRole === 'issuer_staff' ? 'text-blue-600' : 'text-gray-400'}`} />
                  <div className="font-medium text-sm">Issuer Staff</div>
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
                  <CheckCircle className={`mx-auto h-6 w-6 mb-2 ${editMemberRole === 'verifier_staff' ? 'text-green-600' : 'text-gray-400'}`} />
                  <div className="font-medium text-sm">Verifier Staff</div>
                </button>
              </div>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button onClick={handleEditRole} disabled={isProcessing} className="w-full sm:w-auto">
              {isProcessing ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
