import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { 
  Building2, 
  Clock, 
  CheckCircle, 
  Search, 
  RefreshCw, 
  Eye, 
  Users, 
  Calendar, 
  ShieldCheck,
  MoreVertical,
  Pause,
  ThumbsDown,
  AlertTriangle,
  XCircle,
  Mail,
  FileText,
  MapPin,
  ExternalLink,
  ChevronRight,
  Filter,
  Download,
  Activity
} from 'lucide-react';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { organizationsApi } from '@/modules/admin/features/organizations/organizations.api';
import { Organization } from '@/modules/admin/features/organizations/organizations.types';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';
import { cn } from '@/shared/utils/cn';

export function OrganizationsManagementPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('approved');
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [pendingOrganizations, setPendingOrganizations] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrgForDrawer, setSelectedOrgForDrawer] = useState<Organization | null>(null);
  
  // Dialog states
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [isSuspendDialogOpen, setIsSuspendDialogOpen] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [reason, setReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [approved, pending] = await Promise.all([
        organizationsApi.listOrganizations(1, 100, true),
        organizationsApi.listPendingOrganizations()
      ]);
      
      setOrganizations(approved.results || approved || []);
      setPendingOrganizations(Array.isArray(pending) ? pending : []);
    } catch (error: any) {
      toast.error('Failed to load organizations');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRejectClick = (org: Organization) => {
    setSelectedOrg(org);
    setReason('');
    setIsRejectDialogOpen(true);
  };

  const handleSuspendClick = (org: Organization) => {
    setSelectedOrg(org);
    setReason('');
    setIsSuspendDialogOpen(true);
  };

  const handleReject = async () => {
    if (!selectedOrg || !reason.trim()) {
      toast.error('Please provide a reason');
      return;
    }
    setIsProcessing(true);
    try {
      await organizationsApi.rejectOrganization(selectedOrg.id, reason);
      toast.success('Organization rejected successfully');
      setIsRejectDialogOpen(false);
      setSelectedOrgForDrawer(null);
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to reject organization');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSuspend = async () => {
    if (!selectedOrg) return;
    setIsProcessing(true);
    try {
      await organizationsApi.updateOrganization(selectedOrg.id, {
        status: 'suspended',
        suspension_reason: reason || 'Suspended by admin'
      });
      toast.success('Organization suspended successfully');
      setIsSuspendDialogOpen(false);
      setSelectedOrgForDrawer(null);
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to suspend organization');
    } finally {
      setIsProcessing(false);
    }
  };

  const filterOrgs = (list: Organization[]) => {
    if (!searchQuery) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(org => 
      org.name.toLowerCase().includes(q) || 
      org.official_email?.toLowerCase().includes(q)
    );
  };

  const filteredApproved = filterOrgs(organizations);
  const filteredPending = filterOrgs(pendingOrganizations);

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-[1600px] mx-auto min-h-screen bg-[#F8FAFC]">
      {/* Responsive Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8 lg:mb-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-1 bg-[#1E2A5E] rounded-full" />
            <span className="text-[10px] sm:text-xs font-semibold text-[#1E2A5E] tracking-wider uppercase">Institutional Core</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-[#0F172A] tracking-tight">Organization Control</h1>
          <p className="text-[#64748B] text-base lg:text-lg font-medium">Verify and monitor your institutional partner network.</p>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-4">
           <Button variant="outline" className="flex-1 sm:flex-none bg-white border-slate-200 text-slate-600 hover:bg-slate-50 transition-all font-semibold text-xs sm:text-sm h-10 sm:h-11">
            <Download className="h-4 w-4 mr-2 hidden sm:block" />
            Export
          </Button>
          <Button onClick={loadData} variant="outline" className="flex-1 sm:flex-none bg-white border-slate-200 text-slate-600 hover:bg-slate-50 transition-all font-semibold text-xs sm:text-sm h-10 sm:h-11">
            <RefreshCw className="h-4 w-4 mr-2 hidden sm:block" />
            Sync
          </Button>
        </div>
      </div>

      {/* Responsive Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 lg:mb-10">
        <StatCard 
          label="Total Active" 
          value={organizations.length} 
          icon={Building2} 
          color="blue"
          subtext="Verified partners"
        />
        <StatCard 
          label="Pending Review" 
          value={pendingOrganizations.length} 
          icon={Clock} 
          color="orange"
          subtext="New applications"
        />
        <StatCard 
          label="High Trust" 
          value={organizations.filter(o => o.trust_level === 'high').length} 
          icon={ShieldCheck} 
          color="green"
          subtext="Vetted institutions"
        />
        <StatCard 
          label="Network Health" 
          value="99.8%" 
          icon={Activity} 
          color="emerald"
          subtext="System uptime"
        />
      </div>

      <Tabs defaultValue="approved" onValueChange={setActiveTab} className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden transition-all duration-300">
        <div className="border-b border-slate-100 bg-slate-50/50 p-4 sm:p-6 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 sm:gap-6">
          <TabsList className="bg-slate-200/50 p-1 rounded-xl h-11 sm:h-12 w-full md:w-auto overflow-x-auto">
            <TabsTrigger 
              value="approved" 
              className="flex-1 md:flex-none px-4 sm:px-8 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#1E2A5E] data-[state=active]:shadow-md transition-all font-bold tracking-tight text-slate-500 whitespace-nowrap text-xs sm:text-sm"
            >
              Verified
              <Badge variant="secondary" className="ml-2 bg-[#E2E8F0] text-[#1E2A5E] font-bold border-none px-1.5 py-0">
                {organizations.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger 
              value="pending" 
              className="flex-1 md:flex-none px-4 sm:px-8 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#EA580C] data-[state=active]:shadow-md transition-all font-bold tracking-tight text-slate-500 whitespace-nowrap text-xs sm:text-sm"
            >
              Pending
              <Badge variant="secondary" className="ml-2 bg-[#FFEDD5] text-[#9A3412] font-bold border-none px-1.5 py-0">
                {pendingOrganizations.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto">
            <div className="relative group flex-1 md:w-80 lg:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-slate-400 group-focus-within:text-[#1E2A5E] transition-colors" />
              <Input 
                placeholder="Search..." 
                className="pl-10 sm:pl-12 h-11 sm:h-12 bg-white border-slate-200 focus:border-[#1E2A5E] focus:ring-[#1E2A5E] rounded-xl shadow-sm transition-all text-slate-700 font-medium text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon" className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl text-slate-400 bg-white border-slate-200 flex-shrink-0">
              <Filter className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <TabsContent value="approved" className="m-0 focus-visible:outline-none">
          {filteredApproved.length === 0 ? (
            <EmptyState icon={Building2} label="No partners found." />
          ) : (
            <AdaptiveList 
              data={filteredApproved} 
              type="approved" 
              onSelect={setSelectedOrgForDrawer} 
            />
          )}
        </TabsContent>

        <TabsContent value="pending" className="m-0 focus-visible:outline-none">
          {filteredPending.length === 0 ? (
            <EmptyState icon={Clock} label="Queue is empty." />
          ) : (
            <AdaptiveList 
              data={filteredPending} 
              type="pending" 
              onSelect={setSelectedOrgForDrawer} 
            />
          )}
        </TabsContent>
      </Tabs>

      {/* Side Details Drawer - Mobile Optimized */}
      <Sheet open={!!selectedOrgForDrawer} onOpenChange={(open) => !open && setSelectedOrgForDrawer(null)}>
        <SheetContent className="w-full sm:max-w-xl p-0 border-l border-slate-100 shadow-2xl overflow-y-auto bg-white">
          {selectedOrgForDrawer && (
            <div className="flex flex-col h-full min-h-screen sm:min-h-0">
               <div className="p-6 sm:p-8 border-b border-slate-50 bg-slate-50/30">
                <div className="flex justify-between items-start mb-6">
                  <div className={cn(
                    "h-14 w-14 sm:h-16 sm:w-16 rounded-2xl flex items-center justify-center shadow-lg transition-transform hover:scale-105 duration-300",
                    selectedOrgForDrawer.status === 'approved' ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                  )}>
                    {selectedOrgForDrawer.status === 'approved' ? <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8" /> : <Clock className="w-7 h-7 sm:w-8 sm:h-8" />}
                  </div>
                  <div className="flex gap-2">
                     <Badge className={cn("px-3 sm:px-4 py-1 text-[10px] sm:text-xs font-black uppercase tracking-widest", 
                      selectedOrgForDrawer.status === 'approved' ? 'bg-green-500 text-white' : 'bg-orange-500 text-white'
                    )}>
                      {selectedOrgForDrawer.status}
                    </Badge>
                  </div>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] mb-2 uppercase tracking-tighter wrap">{selectedOrgForDrawer.name}</h2>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[#64748B] font-semibold text-xs sm:text-sm">
                  <span>{selectedOrgForDrawer.organization_type}</span>
                  <span className="h-1 w-1 rounded-full bg-slate-300 hidden sm:block" />
                   <span>ID: #{selectedOrgForDrawer.id.slice(0, 8)}</span>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-8 sm:space-y-10 flex-1">
                {/* Contact Info */}
                <section>
                  <h3 className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest mb-4 sm:mb-6">Contact</h3>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="flex items-center gap-4 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-100/50 hover:bg-slate-100 transition-colors cursor-pointer group">
                      <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-[#1E2A5E]">
                        <Mail size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">Official Email</p>
                        <p className="text-slate-900 font-extrabold text-sm sm:text-base truncate">{selectedOrgForDrawer.official_email}</p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* Metadata */}
                <section>
                  <h3 className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest mb-4 sm:mb-6">Operations</h3>
                   <div className="grid grid-cols-2 gap-3 sm:gap-4">
                     <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl border border-slate-100">
                      <Users className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400 mb-2" />
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Members</p>
                      <p className="text-xl sm:text-2xl font-black text-slate-900">{selectedOrgForDrawer.member_count || 0}</p>
                    </div>
                     <div className="bg-slate-50/50 p-4 sm:p-6 rounded-2xl border border-slate-100">
                      <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400 mb-2" />
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Documents</p>
                      <p className="text-xl sm:text-2xl font-black text-slate-900">{selectedOrgForDrawer.documents?.length || 0}</p>
                    </div>
                  </div>
                </section>

                {/* Status Specific Info */}
                {selectedOrgForDrawer.status === 'approved' && (
                  <section className="bg-[#1E2A5E] text-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl shadow-[#1E2A5E]/20 relative overflow-hidden">
                    <div className="absolute -right-4 sm:-right-6 -bottom-4 sm:-bottom-6 opacity-10">
                      <ShieldCheck className="w-20 h-20 sm:w-32 sm:h-32" />
                    </div>
                    <h3 className="text-[10px] sm:text-xs font-black text-blue-200 uppercase tracking-widest mb-4">Verification</h3>
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl sm:rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center">
                        <ShieldCheck size={20} />
                      </div>
                      <div>
                        <p className="text-lg sm:text-2xl font-black uppercase">{selectedOrgForDrawer.trust_level} TRUST</p>
                        <p className="text-blue-200 text-[10px] sm:text-xs font-bold tracking-tight">Vetted on {new Date(selectedOrgForDrawer.application_reviewed_at || Date.now()).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </section>
                )}
              </div>

              {/* Drawer Actions - Mobile Ready */}
              <div className="p-6 sm:p-8 border-t border-slate-100 bg-slate-50/50 flex flex-col gap-3 sm:gap-4 mt-auto">
                {selectedOrgForDrawer.status === 'approved' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <Button 
                      className="h-12 sm:h-14 bg-white border-slate-200 text-[#0F172A] hover:bg-slate-100 font-black rounded-xl sm:rounded-2xl shadow-sm border text-sm"
                      onClick={() => navigate(`/admin/organizations/${selectedOrgForDrawer.id}/details`)}
                    >
                      <Eye className="h-4 w-4 sm:h-5 sm:w-5 mr-3" />
                      View Dossier
                    </Button>
                    <Button 
                       className="h-12 sm:h-14 bg-white border-slate-200 text-[#0F172A] hover:bg-slate-100 font-black rounded-xl sm:rounded-2xl shadow-sm border text-sm"
                      onClick={() => navigate(`/admin/organizations/${selectedOrgForDrawer.id}/members`)}
                    >
                      <Users className="h-4 w-4 sm:h-5 sm:w-5 mr-3" />
                      Manage Staff
                    </Button>
                    <Button 
                      variant="destructive" 
                      className="h-12 sm:h-14 sm:col-span-2 bg-[#EF4444] hover:bg-[#DC2626] text-white font-black rounded-xl sm:rounded-2xl shadow-lg shadow-red-200 text-sm"
                      onClick={() => handleSuspendClick(selectedOrgForDrawer)}
                    >
                      <Pause className="h-4 w-4 sm:h-5 sm:w-5 mr-3" />
                      Suspend Partner
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:gap-4">
                    <Button 
                      className="h-14 sm:h-16 bg-[#009A44] hover:bg-[#007A36] text-white font-black rounded-xl sm:rounded-2xl shadow-xl shadow-green-200 text-base sm:text-lg"
                      onClick={() => navigate(`/admin/organizations/${selectedOrgForDrawer.id}/review`)}
                    >
                      <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 mr-3" />
                      Start Formal Review
                    </Button>
                    <Button 
                      variant="outline" 
                      className="h-14 sm:h-16 border-red-200 text-[#EF4444] hover:bg-red-50 font-black rounded-xl sm:rounded-2xl text-base sm:text-lg"
                      onClick={() => handleRejectClick(selectedOrgForDrawer)}
                    >
                      <ThumbsDown className="h-5 w-5 sm:h-6 sm:w-6 mr-3" />
                      Decline Application
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Dialogs - Responsive Width */}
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
  );
}

function StatCard({ label, value, icon: Icon, color, subtext }: any) {
  const getColors = () => {
    switch(color) {
      case 'blue': return 'text-blue-600 bg-blue-50 border-blue-100';
      case 'orange': return 'text-orange-600 bg-orange-50 border-orange-100';
      case 'green': return 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'emerald': return 'text-[#009A44] bg-[#F0FDF4] border-[#DCFCE7]';
      default: return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  return (
    <Card className="border-none shadow-sm bg-white overflow-hidden group hover:shadow-lg transition-all duration-500 rounded-2xl lg:rounded-3xl">
      <CardContent className="p-5 sm:p-8">
        <div className="flex justify-between items-start mb-4 sm:mb-6">
          <div className={cn("h-12 w-12 sm:h-16 sm:w-16 rounded-xl sm:rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110", getColors())}>
            <Icon className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6 text-slate-300" />
          </div>
        </div>
        <h3 className="text-3xl sm:text-4xl font-black text-[#0F172A] tracking-tighter mb-1">{value}</h3>
        <p className="text-[#64748B] text-[10px] sm:text-xs uppercase font-black tracking-widest flex items-center gap-2">
          {label}
        </p>
        <p className="text-slate-400 text-[10px] sm:text-xs font-bold mt-1.5 sm:mt-2 tracking-tight">{subtext}</p>
      </CardContent>
    </Card>
  );
}

/**
 * AdaptiveList - Switches between Table (MD and UP) and Card List (SM and DOWN)
 */
function AdaptiveList({ data, type, onSelect }: any) {
  return (
    <>
      {/* Desktop View (Table) */}
      <div className="hidden md:block">
        <Table>
          <TableHeader className="bg-slate-50/80 backdrop-blur-md sticky top-0 z-10">
            <TableRow className="hover:bg-transparent border-slate-100 h-16">
              <TableHead className="w-[350px] lg:w-[450px] font-black text-[#64748B] uppercase tracking-widest text-[10px] sm:text-xs px-8">Institution</TableHead>
              <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-[10px] sm:text-xs">Official Contact</TableHead>
              <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-[10px] sm:text-xs">Status Profile</TableHead>
              <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-[10px] sm:text-xs text-right px-8">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((org: any) => (
              <TableRow 
                key={org.id} 
                className="group cursor-pointer border-slate-50 hover:bg-[#F1F5F9]/60 transition-all duration-300 h-20 sm:h-24"
                onClick={() => onSelect(org)}
              >
                <TableCell className="px-8">
                  <div className="flex items-center gap-4 sm:gap-5">
                    <div className={cn(
                      "h-10 w-10 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl flex items-center justify-center font-black text-base sm:text-xl shadow-sm border border-slate-100 transition-transform group-hover:scale-105 duration-300",
                      type === 'approved' ? 'bg-white text-[#1E2A5E]' : 'bg-white text-orange-600'
                    )}>
                      {org.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-black text-[#0F172A] text-sm sm:text-lg leading-tight uppercase tracking-tight group-hover:text-[#1E2A5E] transition-colors line-clamp-1">{org.name}</div>
                      <div className="text-slate-400 font-bold text-[10px] sm:text-sm mt-0.5 sm:mt-1 flex items-center gap-2 uppercase tracking-wide">
                        {org.organization_type}
                        <span className="h-1 w-1 rounded-full bg-slate-200 hidden sm:block" />
                        <span className="hidden lg:block">ID: {org.id.slice(0, 8)}</span>
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="text-[#0F172A] font-extrabold text-xs sm:text-sm truncate max-w-[150px] lg:max-w-none">{org.official_email}</span>
                    <span className="text-slate-400 font-bold text-[9px] sm:text-[11px] uppercase tracking-widest mt-0.5 sm:mt-1">Verified Channel</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 sm:gap-3">
                    {type === 'approved' ? (
                      <Badge className={cn("px-2 sm:px-4 py-1 sm:py-1.5 rounded-full font-black text-[8px] sm:text-[10px] border shadow-sm", 
                        org.trust_level === 'high' ? 'bg-emerald-50 text-emerald-700 border-emerald-100 shadow-emerald-100/50' :
                        org.trust_level === 'medium' ? 'bg-blue-50 text-blue-700 border-blue-100 shadow-blue-100/50' :
                        'bg-slate-50 text-slate-700 border-slate-100 shadow-slate-100/50'
                      )}>
                        {org.trust_level?.toUpperCase()} TRUST
                      </Badge>
                    ) : (
                      <Badge className="px-2 sm:px-4 py-1 sm:py-1.5 rounded-full font-black text-[8px] sm:text-[10px] bg-orange-50 text-orange-700 border-orange-100 shadow-sm shadow-orange-100/50">
                        PENDING REVIEW
                      </Badge>
                    )}
                     <div className="hidden xl:flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1E2A5E] animate-pulse" />
                      <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{org.member_count || 0} POS</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right px-8">
                   <Button variant="ghost" size="icon" className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl hover:bg-white hover:shadow-md transition-all group-hover:bg-white flex-shrink-0">
                      <ChevronRight className={cn("h-5 w-5 sm:h-6 sm:w-6 text-slate-300 transition-all group-hover:text-[#1E2A5E] group-hover:translate-x-1")} />
                   </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile View (Card List) */}
      <div className="md:hidden divide-y divide-slate-100">
        {data.map((org: any) => (
          <div 
            key={org.id} 
            className="p-5 active:bg-slate-50 transition-colors cursor-pointer flex items-center justify-between gap-4"
            onClick={() => onSelect(org)}
          >
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className={cn(
                "h-12 w-12 rounded-xl flex items-center justify-center font-black text-lg shadow-sm border border-slate-100 flex-shrink-0",
                type === 'approved' ? 'bg-white text-[#1E2A5E]' : 'bg-white text-orange-600'
              )}>
                {org.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-[#0F172A] text-base truncate uppercase tracking-tight">{org.name}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wide truncate">{org.organization_type}</span>
                  {type === 'approved' ? (
                     <Badge className={cn("px-2 py-0.5 rounded-full font-black text-[8px] bg-emerald-50 text-emerald-700 border-emerald-100 whitespace-nowrap")}>
                      {org.trust_level?.toUpperCase()}
                    </Badge>
                  ) : (
                    <Badge className="px-2 py-0.5 rounded-full font-black text-[8px] bg-orange-50 text-orange-700 border-orange-100">
                      PENDING
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-slate-300 flex-shrink-0" />
          </div>
        ))}
      </div>
    </>
  );
}

function EmptyState({ icon: Icon, label }: any) {
  return (
    <div className="flex flex-col items-center justify-center py-20 lg:py-32 text-center bg-slate-50/30 rounded-2xl sm:rounded-3xl m-4 sm:m-10 border-2 border-dashed border-slate-100">
      <div className="h-16 w-16 lg:h-24 lg:w-24 bg-white rounded-2xl lg:rounded-3xl shadow-xl flex items-center justify-center mb-6 lg:mb-8 border border-slate-100">
        <Icon className="h-7 w-7 lg:h-10 lg:w-10 text-slate-300" />
      </div>
      <h3 className="text-xl lg:text-2xl font-black text-slate-900 mb-2 uppercase tracking-tighter px-4">{label}</h3>
      <p className="text-slate-400 font-bold max-w-xs lg:max-w-sm mx-auto px-4 text-sm">Please refine your search or sync the data core.</p>
    </div>
  );
}

function RejectDialog({ isOpen, onClose, onConfirm, orgName, reason, setReason, isProcessing }: any) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] sm:max-w-[600px] p-0 overflow-hidden border-none rounded-2xl sm:rounded-[32px] shadow-2xl">
        <div className="bg-red-500 p-6 sm:p-8 text-white relative">
           <div className="absolute top-0 right-0 p-6 sm:p-8 opacity-20">
              <XCircle className="w-16 h-16 sm:w-24 sm:h-24" />
           </div>
           <h2 className="text-2xl sm:text-3xl font-black tracking-tighter uppercase mb-2">Decline Application</h2>
           <p className="text-red-100 font-bold text-sm sm:text-base">Target: {orgName}</p>
        </div>
        <div className="p-6 sm:p-8 bg-white">
          <Label htmlFor="reject-reason" className="mb-4 block text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest">Formal Rejection Reason</Label>
          <Textarea
            id="reject-reason"
            placeholder="Document reason for rejection..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={5}
            className="resize-none focus:ring-red-500 border-slate-200 rounded-xl sm:rounded-2xl p-4 sm:p-5 font-medium text-slate-700 mb-6 transition-all text-sm"
          />
           <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" className="h-12 sm:h-14 flex-1 rounded-xl sm:rounded-2xl font-black border-slate-200 text-slate-600 hover:bg-slate-50 text-sm" onClick={onClose} disabled={isProcessing}>
               Abort
            </Button>
            <Button variant="destructive" className="h-12 sm:h-14 flex-1 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl sm:rounded-2xl shadow-xl shadow-red-200 text-sm" onClick={onConfirm} disabled={isProcessing}>
              {isProcessing ? 'Processing...' : 'Confirm'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SuspendDialog({ isOpen, onClose, onConfirm, orgName, reason, setReason, isProcessing }: any) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] sm:max-w-[600px] p-0 overflow-hidden border-none rounded-2xl sm:rounded-[32px] shadow-2xl">
        <div className="bg-white border-b-2 border-slate-200 p-6 sm:p-8 text-slate-900 relative">
           <div className="absolute top-0 right-0 p-6 sm:p-8 opacity-10">
              <AlertTriangle className="w-16 h-16 sm:w-24 sm:h-24 text-amber-500" />
           </div>
           <h2 className="text-2xl sm:text-3xl font-black tracking-tighter uppercase mb-2 text-slate-900">Suspend Operation</h2>
           <p className="text-slate-600 font-bold text-sm sm:text-base">Target: {orgName}</p>
        </div>
        <div className="p-6 sm:p-8 bg-white">
          <Label htmlFor="suspend-reason" className="mb-4 block text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest">Suspension Log Entry</Label>
          <Textarea
            id="suspend-reason"
            placeholder="Document the cause for suspension..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={5}
            className="resize-none focus:ring-slate-900 border-slate-200 rounded-xl sm:rounded-2xl p-4 sm:p-5 font-medium text-slate-700 mb-6 transition-all text-sm"
          />
           <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="outline" className="h-12 sm:h-14 flex-1 rounded-xl sm:rounded-2xl font-black border-slate-200 text-slate-600 hover:bg-slate-50 text-sm" onClick={onClose} disabled={isProcessing}>
               Cancel
            </Button>
            <Button variant="destructive" className="h-12 sm:h-14 flex-1 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl sm:rounded-2xl shadow-xl shadow-red-200 text-sm" onClick={onConfirm} disabled={isProcessing}>
              {isProcessing ? 'Processing...' : 'Enforce'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
