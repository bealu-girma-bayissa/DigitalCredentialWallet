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
  Activity,
  Layers,
  Zap,
  Cpu,
  Verified,
  Lock,
  Smartphone,
  ExternalLink,
  ChevronRight,
  MoreVertical,
  Terminal,
  History,
  Database,
  Globe,
  Fingerprint,
  Users,
  Hash,
  Award,
  Gavel,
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
import {
  IssuerAccreditation,
  CredentialTypeAuthorization,
  CreateIssuerAccreditationPayload,
  CreateCredentialTypeAuthorizationPayload,
} from '@/modules/admin/features/trust-registry/trust-registry.types';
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
  const [selectedAccreditation, setSelectedAccreditation] = useState<IssuerAccreditation | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [newAccreditation, setNewAccreditation] = useState<CreateIssuerAccreditationPayload>({
    organization_id: '',
    issuer_did: '',
    valid_until: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    accreditation_type: 'provisional',
    accreditation_level: 1,
    notes: '',
    metadata: {},
  });

  // Authorization Dialogs
  const [isCreateAuthorizationOpen, setIsCreateAuthorizationOpen] = useState(false);
  const [isDeleteAuthorizationOpen, setIsDeleteAuthorizationOpen] = useState(false);
  const [selectedAuthorization, setSelectedAuthorization] = useState<CredentialTypeAuthorization | null>(null);
  const [newAuthorization, setNewAuthorization] = useState<CreateCredentialTypeAuthorizationPayload>({
    issuer_accreditation_id: '',
    credential_type_id: '',
    valid_until: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    max_issuances_per_month: null,
    notes: '',
    metadata: {},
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

  const filteredAccreditations = accreditations.filter((a: IssuerAccreditation) =>
    !searchQuery ||
    a.organization_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.issuer_did?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAuthorizations = authorizations.filter((a: CredentialTypeAuthorization) =>
    !searchQuery ||
    a.credential_type_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.issuer_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateAccreditation = async () => {
    if (!newAccreditation.organization_id || !newAccreditation.issuer_did) {
      toast.error('Organization ID and Issuer DID are required');
      return;
    }
    try {
      await createAccreditationMutation.mutateAsync(newAccreditation);
      setIsCreateAccreditationOpen(false);
      setNewAccreditation({
        organization_id: '',
        issuer_did: '',
        valid_until: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        accreditation_type: 'provisional',
        accreditation_level: 1,
        notes: '',
        metadata: {},
      });
      toast.success('Accreditation record initiated');
    } catch {}
  };

  const handleDeleteAccreditation = async () => {
    if (!selectedAccreditation) return;
    try {
      await deleteAccreditationMutation.mutateAsync(selectedAccreditation.id);
      setIsDeleteAccreditationOpen(false);
      setSelectedAccreditation(null);
      toast.success('Accreditation purged from registry');
    } catch {}
  };

  const handleApproveAccreditation = async (id: string) => {
    try {
      await approveAccreditationMutation.mutateAsync(id);
      toast.success('Accreditation state: AUTHORIZED');
    } catch {}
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
      toast.success('Accreditation state: REJECTED');
    } catch {}
  };

  const handleCreateAuthorization = async () => {
    if (!newAuthorization.credential_type_id || !newAuthorization.issuer_accreditation_id) {
      toast.error('Credential type and issuer accreditation are required');
      return;
    }
    try {
      await createAuthorizationMutation.mutateAsync(newAuthorization);
      setIsCreateAuthorizationOpen(false);
      setNewAuthorization({
        issuer_accreditation_id: '',
        credential_type_id: '',
        valid_until: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        max_issuances_per_month: null,
        notes: '',
        metadata: {},
      });
      toast.success('Authorization token generated');
    } catch {}
  };

  const handleDeleteAuthorization = async () => {
    if (!selectedAuthorization) return;
    try {
      await deleteAuthorizationMutation.mutateAsync(selectedAuthorization.id);
      setIsDeleteAuthorizationOpen(false);
      setSelectedAuthorization(null);
      toast.success('Authorization revoked permanently');
    } catch {}
  };

  const handleToggleAuthorization = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'approved' ? 'suspended' : 'approved';
    try {
      await toggleAuthorizationStatusMutation.mutateAsync({ id, status: newStatus as 'approved' | 'suspended' });
      toast.success(`Authorization state: ${newStatus.toUpperCase()}`);
    } catch {}
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><CheckCircle className="h-3 w-3 mr-1 inline" />Approved</Badge>;
      case 'pending':
        return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><Clock className="h-3 w-3 mr-1 inline" />Pending</Badge>;
      case 'suspended':
        return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><AlertTriangle className="h-3 w-3 mr-1 inline" />Suspended</Badge>;
      case 'revoked':
        return <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><XCircle className="h-3 w-3 mr-1 inline" />Revoked</Badge>;
      case 'expired':
        return <Badge className="bg-slate-500/10 text-gray-500 border-slate-500/20 px-2 py-0.5 font-semibold text-[10px] uppercase tracking-wider"><Clock className="h-3 w-3 mr-1 inline" />Expired</Badge>;
      default:
        return <Badge variant="outline" className="text-[10px] font-semibold">{status}</Badge>;
    }
  };

  const tabs = [
    { id: 'accreditations' as TabType, label: 'Issuer Accreditations', icon: Shield, count: accreditations.length },
    { id: 'authorizations' as TabType, label: 'Access Authorizations', icon: FileKey, count: authorizations.length },
  ];

  if (accreditationsLoading || authorizationsLoading) {
    return (
      <div className="flex items-center justify-center py-20 min-h-[60vh] bg-gray-50">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="w-14 h-14 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Shield className="w-5 h-5 text-indigo-400 animate-pulse" />
            </div>
          </div>
          <p className="text-gray-500 font-poppins font-semibold tracking-wider text-[11px] uppercase animate-pulse">
            Authenticating Trust Protocol...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12 space-y-8 font-poppins">

      {/* Header */}
      <div className="relative overflow-hidden rounded-b-[32px] bg-white border-b border-gray-200 pt-12 pb-14 px-6 lg:px-10 shadow-lg">
        <div className="max-w-[1280px] mx-auto relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
              <span className="text-[10px] font-semibold text-indigo-300 uppercase tracking-wider">National Trust Framework</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">
              Trust <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-indigo-400">Registry</span>
            </h1>
            <p className="text-gray-500 text-sm font-normal leading-relaxed max-w-xl">
              The authoritative source of truth for entity accreditation and cryptographic authorization. Manage the root of trust for all verifiable interactions in the ecosystem.
            </p>
          </div>
          <Button
            onClick={() => activeTab === 'accreditations' ? setIsCreateAccreditationOpen(true) : setIsCreateAuthorizationOpen(true)}
            className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-95 group"
          >
            <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" />
            {activeTab === 'accreditations' ? 'Accredit Entity' : 'Issue Authorization'}
          </Button>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-8">

        {/* Content layout */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">

           {/* Left Column: Navigation & Filter */}
           <div className="w-full lg:w-64 space-y-6 flex-shrink-0">
              <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm">
                 <div className="space-y-1">
                    {tabs.map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => { setActiveTab(tab.id); setPage(1); }}
                        className={cn(
                          "w-full flex items-center justify-between p-3 rounded-lg font-semibold transition-all group",
                          activeTab === tab.id
                            ? 'bg-indigo-600 text-gray-900 shadow-sm'
                            : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                        )}
                      >
                        <div className="flex items-center gap-3">
                           <tab.icon className={cn("w-4 h-4 transition-transform group-hover:scale-110", activeTab === tab.id ? "text-gray-900" : "text-indigo-400")} />
                           <span className="text-xs">{tab.label}</span>
                        </div>
                        <Badge variant={activeTab === tab.id ? 'secondary' : 'outline'} className="border-0 bg-white/10 text-gray-900 text-[9px]">{tab.count}</Badge>
                      </button>
                    ))}
                 </div>
              </div>

              <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4 shadow-sm">
                 <h4 className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Filter Protocol</h4>
                 <div className="space-y-2">
                    {['all', 'pending', 'approved', 'suspended', 'revoked'].map((status) => (
                      <button
                        key={status}
                        onClick={() => setStatusFilter(status === 'all' ? undefined : status)}
                        className={cn(
                          "w-full flex items-center justify-between p-3 rounded-lg text-[11px] font-semibold transition-all border",
                          (statusFilter === status || (status === 'all' && !statusFilter))
                            ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                            : 'bg-transparent border-gray-100 text-gray-400 hover:border-gray-200'
                        )}
                      >
                        {status.toUpperCase()}
                        {(statusFilter === status || (status === 'all' && !statusFilter)) && <div className="h-1.5 w-1.5 rounded-full bg-indigo-400" />}
                      </button>
                    ))}
                 </div>
              </div>
           </div>

           {/* Right Column: Registry Feed */}
           <div className="flex-1 w-full space-y-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-400 w-4 h-4" />
                <Input
                  placeholder={activeTab === 'accreditations' ? 'Search by org name or issuer DID...' : 'Search by credential type or issuer name...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-11 pl-11 rounded-xl bg-white border-gray-100 focus:ring-indigo-500/20 text-gray-900 text-sm"
                />
              </div>

              {activeTab === 'accreditations' ? (
                <div className="grid grid-cols-1 gap-4">
                  {filteredAccreditations.length === 0 ? (
                    <EmptyState icon={Shield} title="Registry Records Empty" />
                  ) : (
                    filteredAccreditations.map((a: IssuerAccreditation) => (
                      <AccreditationCard
                        key={a.id}
                        accreditation={a}
                        onApprove={handleApproveAccreditation}
                        onReject={() => { setSelectedAccreditation(a); setIsRejectAccreditationOpen(true); }}
                        onDelete={() => { setSelectedAccreditation(a); setIsDeleteAccreditationOpen(true); }}
                        getStatusBadge={getStatusBadge}
                      />
                    ))
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {filteredAuthorizations.length === 0 ? (
                    <EmptyState icon={FileKey} title="Authorization Hub Empty" />
                  ) : (
                    filteredAuthorizations.map((a: CredentialTypeAuthorization) => (
                      <AuthorizationCard
                        key={a.id}
                        authorization={a}
                        onToggle={() => handleToggleAuthorization(a.id, a.status)}
                        onDelete={() => { setSelectedAuthorization(a); setIsDeleteAuthorizationOpen(true); }}
                        getStatusBadge={getStatusBadge}
                      />
                    ))
                  )}
                </div>
              )}
           </div>
        </div>
      </div>

      {/* Create Accreditation Dialog */}
      <Dialog open={isCreateAccreditationOpen} onOpenChange={setIsCreateAccreditationOpen}>
        <DialogContent className="max-w-sm bg-white border border-gray-200 rounded-2xl overflow-hidden p-0 font-poppins">
          <div className="bg-indigo-600 p-5 text-gray-900">
             <DialogHeader>
                <DialogTitle className="text-lg font-bold tracking-tight">Accredit Authority</DialogTitle>
                <DialogDescription className="text-indigo-100/70 text-xs font-normal">Issue formal accreditation to an organization.</DialogDescription>
             </DialogHeader>
          </div>
          <div className="p-5 space-y-5">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Organization ID</Label>
              <Input
                value={newAccreditation.organization_id}
                onChange={e => setNewAccreditation({ ...newAccreditation, organization_id: e.target.value })}
                placeholder="UUID of the organization"
                className="h-11 rounded-xl bg-gray-50 border-gray-100 text-gray-900 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Issuer DID</Label>
              <Input
                value={newAccreditation.issuer_did}
                onChange={e => setNewAccreditation({ ...newAccreditation, issuer_did: e.target.value })}
                placeholder="did:web:example.com"
                className="h-11 rounded-xl bg-gray-50 border-gray-100 text-gray-900 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Valid Until</Label>
              <Input
                type="date"
                value={newAccreditation.valid_until}
                onChange={e => setNewAccreditation({ ...newAccreditation, valid_until: e.target.value })}
                className="h-11 rounded-xl bg-gray-50 border-gray-100 text-gray-900 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Notes (optional)</Label>
              <Input
                value={newAccreditation.notes || ''}
                onChange={e => setNewAccreditation({ ...newAccreditation, notes: e.target.value })}
                placeholder="Accreditation notes"
                className="h-11 rounded-xl bg-gray-50 border-gray-100 text-gray-900 text-sm"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setIsCreateAccreditationOpen(false)} className="flex-1 h-11 rounded-xl border-gray-100 bg-gray-50 text-gray-900 font-semibold text-xs">Cancel</Button>
              <Button onClick={handleCreateAccreditation} disabled={createAccreditationMutation.isPending} className="flex-1 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-semibold text-xs shadow-md">
                {createAccreditationMutation.isPending ? 'Processing...' : 'Authorize record'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Reject Accreditation Dialog */}
      <Dialog open={isRejectAccreditationOpen} onOpenChange={setIsRejectAccreditationOpen}>
        <DialogContent className="max-w-sm bg-white border border-gray-200 rounded-2xl overflow-hidden p-0">
          <div className="bg-rose-600 p-5 text-gray-900">
             <DialogTitle className="text-lg font-bold tracking-tight">Revoke/Reject Trust</DialogTitle>
          </div>
          <div className="p-5 space-y-5 text-gray-900">
            <Label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Formal Rejection Reason</Label>
            <textarea
              className="w-full h-28 px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-gray-900 outline-none focus:ring-2 focus:ring-rose-500/20 transition-all resize-none text-sm"
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Explain the trust violation..."
            />
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => { setIsRejectAccreditationOpen(false); setRejectReason(''); }} className="flex-1 h-11 rounded-xl border-gray-100 bg-gray-50 text-gray-900 font-semibold text-xs">Cancel</Button>
              <Button onClick={handleRejectAccreditation} disabled={rejectAccreditationMutation.isPending || !rejectReason.trim()} className="flex-1 h-11 rounded-xl bg-rose-600 hover:bg-rose-500 text-gray-900 font-semibold text-xs shadow-md">
                Confirm Rejection
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={isDeleteAccreditationOpen} onOpenChange={setIsDeleteAccreditationOpen}>
        <AlertDialogContent className="bg-white border border-gray-200 rounded-2xl text-gray-900 font-poppins">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold">Registry Purge Confirmation</AlertDialogTitle>
            <AlertDialogDescription className="text-gray-500 text-xs font-normal">
              You are about to permanently delete this {activeTab === 'accreditations' ? 'accreditation' : 'authorization'} record from the national registry. This action is irreversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 mt-6">
            <AlertDialogCancel className="flex-1 h-11 rounded-xl border-gray-100 bg-gray-50 text-gray-900 hover:bg-gray-100 font-semibold text-xs">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={activeTab === 'accreditations' ? handleDeleteAccreditation : handleDeleteAuthorization} className="flex-1 h-11 rounded-xl bg-rose-600 hover:bg-rose-500 text-gray-900 font-semibold text-xs border-0 shadow-md">
              Purge Record
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Create Authorization Dialog */}
      <Dialog open={isCreateAuthorizationOpen} onOpenChange={setIsCreateAuthorizationOpen}>
        <DialogContent className="max-w-sm bg-white border border-gray-200 rounded-2xl overflow-hidden p-0 font-poppins">
          <div className="bg-indigo-600 p-5 text-gray-900">
             <DialogTitle className="text-lg font-bold tracking-tight">Issue Authorization</DialogTitle>
          </div>
          <div className="p-5 space-y-5">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Issuer Accreditation ID</Label>
              <Input
                value={newAuthorization.issuer_accreditation_id}
                onChange={e => setNewAuthorization({ ...newAuthorization, issuer_accreditation_id: e.target.value })}
                placeholder="UUID of issuer accreditation"
                className="h-11 rounded-xl bg-gray-50 border-gray-100 text-gray-900 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Credential Type ID</Label>
              <Input
                value={newAuthorization.credential_type_id}
                onChange={e => setNewAuthorization({ ...newAuthorization, credential_type_id: e.target.value })}
                placeholder="UUID of credential type"
                className="h-11 rounded-xl bg-gray-50 border-gray-100 text-gray-900 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">Valid Until</Label>
              <Input
                type="date"
                value={newAuthorization.valid_until}
                onChange={e => setNewAuthorization({ ...newAuthorization, valid_until: e.target.value })}
                className="h-11 rounded-xl bg-gray-50 border-gray-100 text-gray-900 text-sm"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" onClick={() => setIsCreateAuthorizationOpen(false)} className="flex-1 h-11 rounded-xl border-gray-100 bg-gray-50 text-gray-900 font-semibold text-xs">Cancel</Button>
              <Button onClick={handleCreateAuthorization} disabled={createAuthorizationMutation.isPending} className="flex-1 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-gray-900 font-semibold text-xs shadow-md">
                Generate Key
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Sub-components ──

function EmptyState({ icon: Icon, title }: { icon: any, title: string }) {
  return (
    <div className="py-16 text-center space-y-4 bg-white/80 rounded-2xl border-2 border-dashed border-gray-100">
      <div className="h-14 w-14 rounded-xl bg-gray-50 flex items-center justify-center mx-auto text-slate-700">
        <Icon size={30} />
      </div>
      <div className="space-y-1">
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <p className="text-gray-400 text-sm max-w-sm mx-auto font-normal">No trust records found matching your current cryptographic filter.</p>
      </div>
    </div>
  );
}

function AccreditationCard({ accreditation, onApprove, onReject, onDelete, getStatusBadge }: {
  accreditation: IssuerAccreditation;
  onApprove: (id: string) => void;
  onReject: () => void;
  onDelete: () => void;
  getStatusBadge: (status: string) => JSX.Element;
}) {
  return (
    <div className="group">
      <Card className="bg-white/80 border border-gray-100 rounded-2xl shadow-sm transition-all group-hover:translate-y-[-1px]">
        <CardContent className="p-5">
           <div className="flex flex-col md:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-4 flex-1 min-w-0 w-full">
                 <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 flex-shrink-0">
                    <Shield size={22} />
                 </div>
                 <div className="space-y-1.5 flex-1 min-w-0 text-center md:text-left">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                       <h3 className="text-sm font-semibold text-gray-900 truncate">{accreditation.organization_name}</h3>
                       {getStatusBadge(accreditation.status)}
                    </div>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs font-normal text-gray-400">
                       <span className="flex items-center gap-1">
                          <Hash size={12} className="text-slate-600" /> {accreditation.issuer_did ? accreditation.issuer_did.substring(0, 20) + '...' : '—'}
                       </span>
                       <span className="flex items-center gap-1">
                          <Award size={12} className="text-slate-600" /> Level {accreditation.accreditation_level}
                       </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-[10px] font-semibold text-gray-400">
                      <span>Score: {(accreditation.trust_score * 100).toFixed(0)}%</span>
                      <span className="mx-0.5">•</span>
                      <span>{accreditation.accreditation_type}</span>
                      <span className="mx-0.5">•</span>
                      <span>Valid: {accreditation.valid_from ? new Date(accreditation.valid_from).toLocaleDateString() : '—'} → {accreditation.valid_until ? new Date(accreditation.valid_until).toLocaleDateString() : '∞'}</span>
                    </div>
                 </div>
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                 {accreditation.status === 'pending' && (
                   <>
                     <Button size="sm" className="flex-1 md:flex-none h-9 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-gray-900 font-semibold text-xs" onClick={() => onApprove(accreditation.id)}>
                        <CheckCircle className="h-3.5 w-3.5 mr-1.5" />Approve
                     </Button>
                     <Button size="sm" variant="outline" className="h-9 px-4 rounded-lg border-gray-100 bg-gray-50 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/30 font-semibold text-xs" onClick={() => onReject()}>
                        <Gavel className="h-3.5 w-3.5 mr-1.5" />Reject
                     </Button>
                   </>
                 )}
                 <Button size="sm" variant="ghost" className="h-9 w-9 p-0 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10" onClick={() => onDelete()}>
                    <Trash2 className="h-3.5 w-3.5" />
                 </Button>
              </div>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AuthorizationCard({ authorization, onToggle, onDelete, getStatusBadge }: {
  authorization: CredentialTypeAuthorization;
  onToggle: () => void;
  onDelete: () => void;
  getStatusBadge: (status: string) => JSX.Element;
}) {
  return (
    <div className="group">
      <Card className="bg-white/80 border border-gray-100 rounded-2xl shadow-sm transition-all group-hover:translate-y-[-1px]">
        <CardContent className="p-5">
           <div className="flex flex-col md:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-4 flex-1 min-w-0 w-full">
                 <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20 flex-shrink-0">
                    <FileKey size={22} />
                 </div>
                 <div className="space-y-1.5 flex-1 min-w-0 text-center md:text-left">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                       <h3 className="text-sm font-semibold text-gray-900 truncate">{authorization.credential_type_name || authorization.credential_type}</h3>
                       {getStatusBadge(authorization.status)}
                    </div>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-xs font-normal text-gray-400">
                       <span className="flex items-center gap-1">
                          <Building2 size={12} className="text-slate-600" /> Issuer: {authorization.issuer_name || '—'}
                       </span>
                       <span className="flex items-center gap-1">
                          <Cpu size={12} className="text-slate-600" /> Issued: {authorization.total_issuances} / mo: {authorization.issuances_this_month}
                       </span>
                    </div>
                 </div>
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                 <Button
                    size="sm"
                    variant="outline"
                    className={cn(
                      "h-9 px-4 rounded-lg font-semibold text-xs transition-all",
                      authorization.status === 'approved'
                        ? 'border-amber-500/20 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
                        : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                    )}
                    onClick={() => onToggle()}
                 >
                    {authorization.status === 'approved' ? <Lock className="h-3.5 w-3.5 mr-1.5" /> : <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />}
                    {authorization.status === 'approved' ? 'Suspend' : 'Activate'}
                 </Button>
                 <Button size="sm" variant="ghost" className="h-9 w-9 p-0 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10" onClick={() => onDelete()}>
                    <Trash2 className="h-3.5 w-3.5" />
                 </Button>
              </div>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}