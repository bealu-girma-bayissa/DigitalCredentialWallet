import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Shield,
  ShieldCheck,
  ShieldX,
  Plus,
  Search,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Building2,
  FileKey,
  AlertTriangle,
  Trash2,
  Eye,
} from 'lucide-react';
import {
  useAccreditations,
  useAuthorizations,
  useCreateAccreditation,
  useDeleteAccreditation,
  useApproveAccreditation,
  useRejectAccreditation,
  useCreateAuthorization,
  useDeleteAuthorization,
  useToggleAuthorizationStatus,
} from '@/modules/admin/features/trust-registry/trust-registry.hook';
import { Accreditation, Authorization, AccreditationFormData, AuthorizationFormData } from '@/modules/admin/features/trust-registry/trust-registry.types';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import { cn } from '@/shared/utils/cn';

type TabType = 'accreditations' | 'authorizations';

export function AdminTrustRegistryPage() {
  const [activeTab, setActiveTab] = useState<TabType>('accreditations');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);

  // Accreditation Dialogs
  const [isCreateAccreditationOpen, setIsCreateAccreditationOpen] = useState(false);
  const [isDeleteAccreditationOpen, setIsDeleteAccreditationOpen] = useState(false);
  const [isRejectAccreditationOpen, setIsRejectAccreditationOpen] = useState(false);
  const [selectedAccreditation, setSelectedAccreditation] = useState<Accreditation | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [newAccreditation, setNewAccreditation] = useState<AccreditationFormData>({
    name: '',
    organization_id: '',
    credential_type_id: '',
    valid_from: '',
    valid_to: '',
  });

  // Authorization Dialogs
  const [isCreateAuthorizationOpen, setIsCreateAuthorizationOpen] = useState(false);
  const [isDeleteAuthorizationOpen, setIsDeleteAuthorizationOpen] = useState(false);
  const [selectedAuthorization, setSelectedAuthorization] = useState<Authorization | null>(null);
  const [newAuthorization, setNewAuthorization] = useState<AuthorizationFormData>({
    credential_type_id: '',
    issuer_id: '',
    verifier_id: '',
  });

  // Queries
  const [page, setPage] = useState(1);
  const { data: accreditationsData, isLoading: accreditationsLoading } = useAccreditations(page, statusFilter);
  const { data: authorizationsData, isLoading: authorizationsLoading } = useAuthorizations(page, statusFilter);

  // Mutations
  const createAccreditationMutation = useCreateAccreditation();
  const deleteAccreditationMutation = useDeleteAccreditation();
  const approveAccreditationMutation = useApproveAccreditation();
  const rejectAccreditationMutation = useRejectAccreditation();
  const createAuthorizationMutation = useCreateAuthorization();
  const deleteAuthorizationMutation = useDeleteAuthorization();
  const toggleAuthorizationStatusMutation = useToggleAuthorizationStatus();

  const accreditations = Array.isArray(accreditationsData) ? accreditationsData : accreditationsData?.results || [];
  const authorizations = Array.isArray(authorizationsData) ? authorizationsData : authorizationsData?.results || [];

  const filteredAccreditations = accreditations.filter((a: Accreditation) =>
    !searchQuery || a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.organization?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAuthorizations = authorizations.filter((a: Authorization) =>
    !searchQuery || a.credential_type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.issuer?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateAccreditation = async () => {
    if (!newAccreditation.name || !newAccreditation.organization_id) {
      toast.error('Name and organization are required');
      return;
    }
    try {
      await createAccreditationMutation.mutateAsync(newAccreditation);
      setIsCreateAccreditationOpen(false);
      setNewAccreditation({ name: '', organization_id: '', credential_type_id: '', valid_from: '', valid_to: '' });
    } catch {}
  };

  const handleDeleteAccreditation = async () => {
    if (!selectedAccreditation) return;
    try {
      await deleteAccreditationMutation.mutateAsync(selectedAccreditation.id);
      setIsDeleteAccreditationOpen(false);
      setSelectedAccreditation(null);
    } catch {}
  };

  const handleApproveAccreditation = async (id: string) => {
    try { await approveAccreditationMutation.mutateAsync(id); } catch {}
  };

  const handleRejectAccreditation = async () => {
    if (!selectedAccreditation || !rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }
    try {
      await rejectAccreditationMutation.mutateAsync({ id: selectedAccreditation.id, reason: rejectReason });
      setIsRejectAccreditationOpen(false);
      setSelectedAccreditation(null);
      setRejectReason('');
    } catch {}
  };

  const handleCreateAuthorization = async () => {
    if (!newAuthorization.credential_type_id || !newAuthorization.issuer_id) {
      toast.error('Credential type and issuer are required');
      return;
    }
    try {
      await createAuthorizationMutation.mutateAsync(newAuthorization);
      setIsCreateAuthorizationOpen(false);
      setNewAuthorization({ credential_type_id: '', issuer_id: '', verifier_id: '' });
    } catch {}
  };

  const handleDeleteAuthorization = async () => {
    if (!selectedAuthorization) return;
    try {
      await deleteAuthorizationMutation.mutateAsync(selectedAuthorization.id);
      setIsDeleteAuthorizationOpen(false);
      setSelectedAuthorization(null);
    } catch {}
  };

  const handleToggleAuthorization = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    try { await toggleAuthorizationStatusMutation.mutateAsync({ id, status: newStatus as 'active' | 'inactive' }); } catch {}
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
      case 'active':
        return <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle className="h-3 w-3 mr-1" />{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
      case 'pending':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'rejected':
      case 'revoked':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
      case 'inactive':
        return <Badge variant="outline"><AlertTriangle className="h-3 w-3 mr-1" />Inactive</Badge>;
      case 'expired':
        return <Badge className="bg-amber-100 text-amber-700"><Clock className="h-3 w-3 mr-1" />Expired</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const tabs = [
    { id: 'accreditations' as TabType, label: 'Accreditations', icon: Shield, count: accreditations.length },
    { id: 'authorizations' as TabType, label: 'Authorizations', icon: FileKey, count: authorizations.length },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Shield className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Trust Registry</h1>
                <p className="text-sm text-slate-600">Manage accreditations and authorizations</p>
              </div>
            </div>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={() => activeTab === 'accreditations' ? setIsCreateAccreditationOpen(true) : setIsCreateAuthorizationOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              {activeTab === 'accreditations' ? 'New Accreditation' : 'New Authorization'}
            </Button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-4">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setPage(1); }}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors",
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-indigo-300'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                <Badge variant={activeTab === tab.id ? 'secondary' : 'outline'} className="ml-1">{tab.count}</Badge>
              </button>
            ))}
          </div>

          {/* Search & Filter */}
          <div className="flex items-center gap-4">
            <div className="flex-1 flex gap-2">
              <Input
                placeholder={activeTab === 'accreditations' ? 'Search accreditations...' : 'Search authorizations...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-md"
              />
              <Button variant="outline" size="sm"><Search className="w-4 h-4" /></Button>
            </div>
            <div className="flex gap-2">
              {['all', 'pending', 'approved', 'rejected'].filter(s => activeTab === 'accreditations' ? true : s !== 'rejected').map((status) => (
                <Button
                  key={status}
                  variant={statusFilter === status || (status === 'all' && !statusFilter) ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(status === 'all' ? undefined : status)}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {(accreditationsLoading || authorizationsLoading) ? <Loader /> : (
          activeTab === 'accreditations' ? (
            <AccreditationsSection
              accreditations={filteredAccreditations}
              onApprove={handleApproveAccreditation}
              onReject={(a) => { setSelectedAccreditation(a); setIsRejectAccreditationOpen(true); }}
              onDelete={(a) => { setSelectedAccreditation(a); setIsDeleteAccreditationOpen(true); }}
              getStatusBadge={getStatusBadge}
            />
          ) : (
            <AuthorizationsSection
              authorizations={filteredAuthorizations}
              onToggle={handleToggleAuthorization}
              onDelete={(a) => { setSelectedAuthorization(a); setIsDeleteAuthorizationOpen(true); }}
              getStatusBadge={getStatusBadge}
            />
          )
        )}
      </div>

      {/* Create Accreditation Dialog */}
      <Dialog open={isCreateAccreditationOpen} onOpenChange={setIsCreateAccreditationOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-indigo-600" />New Accreditation</DialogTitle>
            <DialogDescription>Create a new issuer accreditation</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Accreditation Name</Label>
              <Input value={newAccreditation.name} onChange={e => setNewAccreditation({ ...newAccreditation, name: e.target.value })} placeholder="e.g. National ID Issuer" />
            </div>
            <div className="space-y-2">
              <Label>Organization ID</Label>
              <Input value={newAccreditation.organization_id} onChange={e => setNewAccreditation({ ...newAccreditation, organization_id: e.target.value })} placeholder="UUID" />
            </div>
            <div className="space-y-2">
              <Label>Credential Type ID</Label>
              <Input value={newAccreditation.credential_type_id} onChange={e => setNewAccreditation({ ...newAccreditation, credential_type_id: e.target.value })} placeholder="UUID (optional)" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Valid From</Label>
                <Input type="date" value={newAccreditation.valid_from} onChange={e => setNewAccreditation({ ...newAccreditation, valid_from: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Valid To</Label>
                <Input type="date" value={newAccreditation.valid_to} onChange={e => setNewAccreditation({ ...newAccreditation, valid_to: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateAccreditationOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateAccreditation} disabled={createAccreditationMutation.isPending} className="bg-indigo-600 hover:bg-indigo-700">
              {createAccreditationMutation.isPending ? 'Creating...' : 'Create Accreditation'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Accreditation Dialog */}
      <Dialog open={isRejectAccreditationOpen} onOpenChange={setIsRejectAccreditationOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Accreditation</DialogTitle>
            <DialogDescription>Provide a reason for rejecting this accreditation</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Label>Rejection Reason</Label>
            <textarea
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500 min-h-[100px]"
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Explain why this accreditation is being rejected..."
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setIsRejectAccreditationOpen(false); setRejectReason(''); }}>Cancel</Button>
            <Button onClick={handleRejectAccreditation} disabled={rejectAccreditationMutation.isPending || !rejectReason.trim()} className="bg-red-600 hover:bg-red-700">
              {rejectAccreditationMutation.isPending ? 'Rejecting...' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteAccreditationOpen} onOpenChange={setIsDeleteAccreditationOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this {activeTab === 'accreditations' ? 'accreditation' : 'authorization'}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <DialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={activeTab === 'accreditations' ? handleDeleteAccreditation : handleDeleteAuthorization} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </DialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Create Authorization Dialog */}
      <Dialog open={isCreateAuthorizationOpen} onOpenChange={setIsCreateAuthorizationOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><FileKey className="w-5 h-5 text-indigo-600" />New Authorization</DialogTitle>
            <DialogDescription>Authorize an issuer for a credential type</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Credential Type ID</Label>
              <Input value={newAuthorization.credential_type_id} onChange={e => setNewAuthorization({ ...newAuthorization, credential_type_id: e.target.value })} placeholder="UUID" />
            </div>
            <div className="space-y-2">
              <Label>Issuer ID</Label>
              <Input value={newAuthorization.issuer_id} onChange={e => setNewAuthorization({ ...newAuthorization, issuer_id: e.target.value })} placeholder="UUID" />
            </div>
            <div className="space-y-2">
              <Label>Verifier ID (optional)</Label>
              <Input value={newAuthorization.verifier_id} onChange={e => setNewAuthorization({ ...newAuthorization, verifier_id: e.target.value })} placeholder="UUID" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateAuthorizationOpen(false)}>Cancel</Button>
            <Button onClick={handleCreateAuthorization} disabled={createAuthorizationMutation.isPending} className="bg-indigo-600 hover:bg-indigo-700">
              {createAuthorizationMutation.isPending ? 'Creating...' : 'Create Authorization'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Authorization Confirmation */}
      <AlertDialog open={isDeleteAuthorizationOpen} onOpenChange={setIsDeleteAuthorizationOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Authorization</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this authorization? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <DialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteAuthorization} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </DialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ── Sub-components ──

function AccreditationsSection({ accreditations, onApprove, onReject, onDelete, getStatusBadge }: {
  accreditations: Accreditation[];
  onApprove: (id: string) => void;
  onReject: (a: Accreditation) => void;
  onDelete: (a: Accreditation) => void;
  getStatusBadge: (status: string) => JSX.Element;
}) {
  if (accreditations.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Shield className="h-10 w-10 text-slate-400" />
        </div>
        <h3 className="text-xl font-semibold text-slate-800 mb-2">No Accreditations</h3>
        <p className="text-slate-500 mb-6">No accreditations have been created yet.</p>
      </div>
    );
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
        <CardTitle className="flex items-center gap-2 text-lg">
          <ShieldCheck className="w-5 h-5 text-indigo-600" />
          Issuer Accreditations ({accreditations.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Organization</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Credential Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Valid Period</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {accreditations.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">{a.name}</td>
                  <td className="px-6 py-4 text-slate-600">{a.organization || '-'}</td>
                  <td className="px-6 py-4 text-slate-600">{a.credential_type || '-'}</td>
                  <td className="px-6 py-4">{getStatusBadge(a.status)}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {a.valid_from ? new Date(a.valid_from).toLocaleDateString() : '-'} → {a.valid_to ? new Date(a.valid_to).toLocaleDateString() : '∞'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      {a.status === 'pending' && (
                        <>
                          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => onApprove(a.id)}>
                            <CheckCircle className="h-3 w-3 mr-1" />Approve
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-600" onClick={() => onReject(a)}>
                            <XCircle className="h-3 w-3 mr-1" />Reject
                          </Button>
                        </>
                      )}
                      <Button size="sm" variant="ghost" className="text-red-600 hover:text-red-700" onClick={() => onDelete(a)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function AuthorizationsSection({ authorizations, onToggle, onDelete, getStatusBadge }: {
  authorizations: Authorization[];
  onToggle: (id: string, status: string) => void;
  onDelete: (a: Authorization) => void;
  getStatusBadge: (status: string) => JSX.Element;
}) {
  if (authorizations.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FileKey className="h-10 w-10 text-slate-400" />
        </div>
        <h3 className="text-xl font-semibold text-slate-800 mb-2">No Authorizations</h3>
        <p className="text-slate-500 mb-6">No credential type authorizations have been created yet.</p>
      </div>
    );
  }

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileKey className="w-5 h-5 text-indigo-600" />
          Credential Type Authorizations ({authorizations.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Credential Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Issuer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Verifier</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Created</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {authorizations.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-900">{a.credential_type}</td>
                  <td className="px-6 py-4 text-slate-600">{a.issuer || '-'}</td>
                  <td className="px-6 py-4 text-slate-600">{a.verifier || '-'}</td>
                  <td className="px-6 py-4">{getStatusBadge(a.status)}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {a.created_at ? new Date(a.created_at).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant={a.status === 'active' ? 'outline' : 'default'}
                        className={a.status === 'active' ? 'text-amber-600' : 'bg-emerald-600 hover:bg-emerald-700'}
                        onClick={() => onToggle(a.id, a.status)}
                      >
                        {a.status === 'active' ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button size="sm" variant="ghost" className="text-red-600" onClick={() => onDelete(a)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}