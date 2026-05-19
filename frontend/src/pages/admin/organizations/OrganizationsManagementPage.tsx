import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import {
  Building2,
  Clock,
  Ban,
  LayoutGrid,
  Search,
  RefreshCw,
  Filter,
  XCircle,
} from 'lucide-react';
import { Organization } from '@/modules/admin/features/organizations/organizations.types';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import { useOrganizationsAdmin, OrgTabValue } from './hooks/useOrganizationsAdmin';
import { OrgStatCards } from './components/OrgStatCards';
import { OrgTable } from './components/OrgTable';
import { OrgDrawer } from './components/OrgDrawer';
import { RejectDialog, SuspendDialog } from './components/OrgDialogs';
import { EmptyState } from './components/EmptyState';

const TABS: OrgTabValue[] = ['all', 'approved', 'pending', 'rejected', 'suspended'];

export function OrganizationsManagementPage() {
  const [activeTab, setActiveTab] = useState<OrgTabValue>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrgForDrawer, setSelectedOrgForDrawer] = useState<Organization | null>(null);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [isSuspendDialogOpen, setIsSuspendDialogOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [reason, setReason] = useState('');

  const { orgs, isLoading, isProcessing, loadData, approve, reject, suspend, reactivate } =
    useOrganizationsAdmin(activeTab);

  const [counts, setCounts] = useState<Record<OrgTabValue, number>>({
    all: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    suspended: 0,
  });

  useEffect(() => {
    void (async () => {
      const { organizationsApi } = await import(
        '@/modules/admin/features/organizations/organizations.api'
      );
      const [all, approved, pending, rejected, suspended] = await Promise.all([
        organizationsApi.listAllOrganizations(),
        organizationsApi.listApprovedOrganizations(),
        organizationsApi.listPendingOrganizations(),
        organizationsApi.listRejectedOrganizations(),
        organizationsApi.listSuspendedOrganizations(),
      ]);
      setCounts({
        all: all.length,
        approved: approved.length,
        pending: pending.length,
        rejected: rejected.length,
        suspended: suspended.length,
      });
    })();
  }, [orgs.length]);

  const q = searchQuery.toLowerCase();
  const filteredList = orgs.filter(
    (org) =>
      !searchQuery ||
      org.name.toLowerCase().includes(q) ||
      org.official_email?.toLowerCase().includes(q) ||
      org.organization_type_name?.toLowerCase().includes(q),
  );

  const statCards = [
    { label: 'All', value: counts.all, icon: LayoutGrid, color: 'slate', subtext: 'Total', tab: 'all' as OrgTabValue },
    { label: 'Approved', value: counts.approved, icon: Building2, color: 'blue', subtext: 'Active', tab: 'approved' as OrgTabValue },
    { label: 'Pending', value: counts.pending, icon: Clock, color: 'orange', subtext: 'Awaiting', tab: 'pending' as OrgTabValue },
    { label: 'Rejected', value: counts.rejected, icon: XCircle, color: 'red', subtext: 'Declined', tab: 'rejected' as OrgTabValue },
    { label: 'Suspended', value: counts.suspended, icon: Ban, color: 'amber', subtext: 'Restricted', tab: 'suspended' as OrgTabValue },
  ];

  const handleReject = async () => {
    if (!selectedOrg || !reason.trim()) {
      toast.error('Provide a reason');
      return;
    }
    const ok = await reject(selectedOrg.id, reason);
    if (ok) {
      setIsRejectDialogOpen(false);
      setSelectedOrgForDrawer(null);
      setActiveTab('rejected');
    }
  };

  const handleSuspend = async () => {
    if (!selectedOrg) return;
    const ok = await suspend(selectedOrg.id, reason);
    if (ok) {
      setIsSuspendDialogOpen(false);
      setSelectedOrgForDrawer(null);
      setActiveTab('suspended');
    }
  };

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="min-h-screen bg-gray-50 pb-12 space-y-6 font-poppins">
      <div className="bg-white border-b border-gray-200 pt-6 pb-8 px-6 lg:px-10">
        <div className="max-w-[1280px] mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Organizations</h1>
            <p className="text-sm text-gray-500 mt-1">
              Full management — view, verify, suspend, reject, reactivate
            </p>
          </div>
          <Button
            onClick={loadData}
            variant="outline"
            className="h-10 px-5 rounded-xl border-gray-200 bg-white text-gray-600 hover:bg-gray-50 font-semibold text-xs"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-6">
        <OrgStatCards stats={statCards} onSelectTab={setActiveTab} />

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as OrgTabValue)}
          className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
        >
          <div className="border-b border-slate-100 bg-slate-50/50 p-4 sm:p-6 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
            <TabsList className="bg-slate-200/50 p-1 rounded-xl h-11 w-full md:w-auto overflow-x-auto">
              {TABS.map((tab) => {
                const colors: Record<string, string> = {
                  all: 'bg-[#E2E8F0] text-[#1E2A5E]',
                  approved: 'bg-[#DCFCE7] text-[#166534]',
                  pending: 'bg-[#FFEDD5] text-[#9A3412]',
                  rejected: 'bg-[#FEE2E2] text-[#991B1B]',
                  suspended: 'bg-[#FEF3C7] text-[#92400E]',
                };
                return (
                  <TabsTrigger
                    key={tab}
                    value={tab}
                    className="flex-1 md:flex-none px-3 sm:px-5 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md transition-all font-bold tracking-tight text-gray-400 whitespace-nowrap text-xs sm:text-sm capitalize"
                  >
                    {tab}
                    <Badge
                      variant="secondary"
                      className={`ml-2 font-bold border-none px-1.5 py-0 ${colors[tab]}`}
                    >
                      {tab === activeTab ? filteredList.length : counts[tab]}
                    </Badge>
                  </TabsTrigger>
                );
              })}
            </TabsList>
            <div className="relative group flex-1 md:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <Input
                placeholder="Search by name, email, type..."
                className="pl-10 h-11 bg-white border-slate-200 focus:border-[#1E2A5E] rounded-xl text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon" className="h-11 w-11 rounded-xl text-gray-500 bg-white border-slate-200">
              <Filter className="h-5 w-5" />
            </Button>
          </div>

          {TABS.map((tab) => (
            <TabsContent key={tab} value={tab} className="m-0 focus-visible:outline-none">
              {filteredList.length === 0 ? (
                <EmptyState icon={Building2} label={`No ${tab === 'all' ? 'organizations' : tab} found.`} />
              ) : (
                <OrgTable data={filteredList} onSelect={setSelectedOrgForDrawer} />
              )}
            </TabsContent>
          ))}
        </Tabs>

        <Sheet open={!!selectedOrgForDrawer} onOpenChange={(open) => !open && setSelectedOrgForDrawer(null)}>
          <SheetContent className="w-full sm:max-w-xl p-0 overflow-y-auto bg-white">
            {selectedOrgForDrawer && (
              <OrgDrawer
                org={selectedOrgForDrawer}
                onApprove={async (org) => {
                  const ok = await approve(org);
                  if (ok) {
                    setSelectedOrgForDrawer(null);
                    setActiveTab('approved');
                  }
                }}
                onReject={() => {
                  setSelectedOrg(selectedOrgForDrawer);
                  setReason('');
                  setIsRejectDialogOpen(true);
                }}
                onSuspend={() => {
                  setSelectedOrg(selectedOrgForDrawer);
                  setReason('');
                  setIsSuspendDialogOpen(true);
                }}
                onReactivate={async (org) => {
                  const ok = await reactivate(org);
                  if (ok) {
                    setSelectedOrgForDrawer(null);
                    setActiveTab('pending');
                  }
                }}
                isProcessing={isProcessing}
              />
            )}
          </SheetContent>
        </Sheet>

        <RejectDialog
          isOpen={isRejectDialogOpen}
          onClose={() => setIsRejectDialogOpen(false)}
          onConfirm={handleReject}
          orgName={selectedOrg?.name || ''}
          reason={reason}
          setReason={setReason}
          isProcessing={isProcessing}
        />
        <SuspendDialog
          isOpen={isSuspendDialogOpen}
          onClose={() => setIsSuspendDialogOpen(false)}
          onConfirm={handleSuspend}
          orgName={selectedOrg?.name || ''}
          reason={reason}
          setReason={setReason}
          isProcessing={isProcessing}
        />
      </div>
    </div>
  );
}

