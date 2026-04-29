import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { 
  Building2, 
  Clock, 
  CheckCircle, 
  Search, 
  RefreshCw, 
  Eye, 
  Users, 
  Mail,
  MapPin,
  ChevronRight,
  Filter,
  Download,
  Activity,
  Briefcase,
  ShieldCheck,
  MoreVertical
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

export function AdminOrganizationsSeparatedPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('issuers');
  const [issuerOrgs, setIssuerOrgs] = useState<Organization[]>([]);
  const [verifierOrgs, setVerifierOrgs] = useState<Organization[]>([]);
  const [pendingOrgs, setPendingOrgs] = useState<Organization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [issuers, verifiers, pending] = await Promise.all([
        organizationsApi.listIssuerOrganizations(),
        organizationsApi.listVerifierOrganizations(),
        organizationsApi.listPendingOrganizations()
      ]);
      
      setIssuerOrgs(Array.isArray(issuers) ? issuers : []);
      setVerifierOrgs(Array.isArray(verifiers) ? verifiers : []);
      setPendingOrgs(Array.isArray(pending) ? pending : []);
    } catch (error: any) {
      toast.error('Failed to load organizations');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApproveOrg = async (orgId: string) => {
    try {
      await organizationsApi.approveOrganization(orgId, 'medium');
      toast.success('Organization approved successfully');
      setSelectedOrg(null);
      loadData();
    } catch (error: any) {
      toast.error('Failed to approve organization');
      console.error(error);
    }
  };

  const handleRejectOrg = async (orgId: string) => {
    try {
      await organizationsApi.rejectOrganization(orgId, 'Rejected by admin');
      toast.success('Organization rejected successfully');
      setSelectedOrg(null);
      loadData();
    } catch (error: any) {
      toast.error('Failed to reject organization');
      console.error(error);
    }
  };

  const filterOrgs = (list: Organization[]) => {
    if (!searchQuery) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(org => 
      org.name.toLowerCase().includes(q) || 
      org.official_email?.toLowerCase().includes(q) ||
      org.country?.toLowerCase().includes(q)
    );
  };

  const filteredIssuers = filterOrgs(issuerOrgs);
  const filteredVerifiers = filterOrgs(verifierOrgs);
  const filteredPending = filterOrgs(pendingOrgs);

  if (isLoading) return <Loader fullScreen />;

  return (
    <div className="p-4 sm:p-6 lg:p-10 max-w-[1600px] mx-auto min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="h-6 w-1 bg-[#1E2A5E] rounded-full" />
            <span className="text-xs font-semibold text-[#1E2A5E] tracking-wider uppercase">Organization Management</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-[#0F172A] tracking-tight">Organizations</h1>
          <p className="text-[#64748B] text-base lg:text-lg font-medium">Manage issuers and verifiers separately</p>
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

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        <StatCard 
          label="Total Issuers" 
          value={issuerOrgs.length} 
          icon={Briefcase} 
          color="blue"
          subtext="Credential issuers"
        />
        <StatCard 
          label="Total Verifiers" 
          value={verifierOrgs.length} 
          icon={ShieldCheck} 
          color="green"
          subtext="Credential verifiers"
        />
        <StatCard 
          label="Pending Review" 
          value={pendingOrgs.length} 
          icon={Clock} 
          color="orange"
          subtext="New applications"
        />
        <StatCard 
          label="Total Active" 
          value={issuerOrgs.length + verifierOrgs.length} 
          icon={Activity} 
          color="emerald"
          subtext="All organizations"
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="issuers" onValueChange={setActiveTab} className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="border-b border-slate-100 bg-slate-50/50 p-4 sm:p-6 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          <TabsList className="bg-slate-200/50 p-1 rounded-xl h-11 w-full md:w-auto">
            <TabsTrigger 
              value="issuers" 
              className="flex-1 md:flex-none px-4 sm:px-8 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#1E2A5E] data-[state=active]:shadow-md transition-all font-bold text-xs sm:text-sm"
            >
              <Briefcase className="h-4 w-4 mr-2" />
              Issuers
              <Badge variant="secondary" className="ml-2 bg-[#E2E8F0] text-[#1E2A5E] font-bold border-none px-1.5 py-0">
                {issuerOrgs.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger 
              value="verifiers" 
              className="flex-1 md:flex-none px-4 sm:px-8 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#009A44] data-[state=active]:shadow-md transition-all font-bold text-xs sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4 mr-2" />
              Verifiers
              <Badge variant="secondary" className="ml-2 bg-[#DCFCE7] text-[#166534] font-bold border-none px-1.5 py-0">
                {verifierOrgs.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger 
              value="pending" 
              className="flex-1 md:flex-none px-4 sm:px-8 rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#EA580C] data-[state=active]:shadow-md transition-all font-bold text-xs sm:text-sm"
            >
              <Clock className="h-4 w-4 mr-2" />
              Pending
              <Badge variant="secondary" className="ml-2 bg-[#FFEDD5] text-[#9A3412] font-bold border-none px-1.5 py-0">
                {pendingOrgs.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search organizations..." 
              className="pl-10 h-11 bg-white border-slate-200 focus:border-[#1E2A5E] focus:ring-[#1E2A5E] rounded-xl text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <TabsContent value="issuers" className="m-0">
          {filteredIssuers.length === 0 ? (
            <EmptyState icon={Briefcase} label="No issuers found" />
          ) : (
            <OrganizationTable 
              organizations={filteredIssuers} 
              type="issuer"
              onSelect={setSelectedOrg}
            />
          )}
        </TabsContent>

        <TabsContent value="verifiers" className="m-0">
          {filteredVerifiers.length === 0 ? (
            <EmptyState icon={ShieldCheck} label="No verifiers found" />
          ) : (
            <OrganizationTable 
              organizations={filteredVerifiers} 
              type="verifier"
              onSelect={setSelectedOrg}
            />
          )}
        </TabsContent>

        <TabsContent value="pending" className="m-0">
          {filteredPending.length === 0 ? (
            <EmptyState icon={Clock} label="No pending applications" />
          ) : (
            <OrganizationTable 
              organizations={filteredPending} 
              type="pending"
              onSelect={setSelectedOrg}
            />
          )}
        </TabsContent>
      </Tabs>

      {/* Details Sheet */}
      <Sheet open={!!selectedOrg} onOpenChange={(open) => !open && setSelectedOrg(null)}>
        <SheetContent className="w-full sm:max-w-2xl p-0 border-l border-slate-100 shadow-2xl overflow-y-auto">
          {selectedOrg && (
            <div className="flex flex-col h-full">
              <div className="p-6 sm:p-8 border-b border-slate-50 bg-slate-50/30">
                <div className="flex justify-between items-start mb-6">
                  <div className={cn(
                    "h-14 w-14 rounded-2xl flex items-center justify-center shadow-lg",
                    selectedOrg.organization_type === 'Issuer' ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
                  )}>
                    {selectedOrg.organization_type === 'Issuer' ? <Briefcase className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
                  </div>
                  <Badge className={cn(
                    "px-4 py-1 text-xs font-black uppercase tracking-widest",
                    selectedOrg.status === 'approved' ? 'bg-green-500 text-white' : 'bg-orange-500 text-white'
                  )}>
                    {selectedOrg.status}
                  </Badge>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] mb-2 uppercase">{selectedOrg.name}</h2>
                <p className="text-sm text-[#64748B] font-semibold">{selectedOrg.organization_type}</p>
              </div>

              <div className="p-6 sm:p-8 space-y-8 flex-1">
                {/* Contact Information */}
                <section>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Contact Information</h3>
                  <div className="space-y-4">
                    <div className="flex items-start gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <Mail className="h-5 w-5 text-slate-400 mt-1 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-500 uppercase">Official Email</p>
                        <p className="text-sm font-semibold text-slate-900 break-all">{selectedOrg.official_email}</p>
                      </div>
                    </div>
                    {selectedOrg.official_phone && (
                      <div className="flex items-start gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <span className="text-xs font-bold text-slate-500 uppercase">Phone</span>
                        <p className="text-sm font-semibold text-slate-900">{selectedOrg.official_phone}</p>
                      </div>
                    )}
                  </div>
                </section>

                {/* Location Information */}
                <section>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Location</h3>
                  <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
                    {selectedOrg.country && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-slate-400" />
                        <span className="text-sm font-semibold text-slate-900">{selectedOrg.country}</span>
                      </div>
                    )}
                    {selectedOrg.city && (
                      <div className="text-sm text-slate-600">{selectedOrg.city}</div>
                    )}
                    {selectedOrg.address && (
                      <div className="text-sm text-slate-600">{selectedOrg.address}</div>
                    )}
                  </div>
                </section>

                {/* Organization Details */}
                <section>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-500 uppercase mb-2">Members</p>
                      <p className="text-2xl font-black text-slate-900">{selectedOrg.member_count || 0}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-500 uppercase mb-2">Trust Level</p>
                      <p className="text-lg font-black text-slate-900 uppercase">{selectedOrg.trust_level || 'N/A'}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-500 uppercase mb-2">Created</p>
                      <p className="text-sm font-semibold text-slate-900">{new Date(selectedOrg.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-500 uppercase mb-2">Type</p>
                      <p className="text-sm font-semibold text-slate-900">{selectedOrg.organization_type}</p>
                    </div>
                  </div>
                </section>

                {/* ID */}
                <section>
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Identifier</h3>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 font-mono text-xs text-slate-600 break-all">
                    {selectedOrg.id}
                  </div>
                </section>
              </div>

              {/* Actions */}
              <div className="p-6 sm:p-8 border-t border-slate-100 bg-slate-50/50 space-y-3">
                {activeTab === 'pending' && (
                  <>
                    <div className="flex gap-3">
                      <Button 
                        className="flex-1 h-12 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl"
                        onClick={() => handleApproveOrg(selectedOrg.id)}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve
                      </Button>
                      <Button 
                        className="flex-1 h-12 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl"
                        onClick={() => handleRejectOrg(selectedOrg.id)}
                      >
                        Reject
                      </Button>
                    </div>
                  </>
                )}
                <div className="flex gap-3">
                  <Button 
                    className="flex-1 h-12 bg-white border-slate-200 text-[#0F172A] hover:bg-slate-100 font-bold rounded-xl border"
                    onClick={() => navigate(`/admin/organizations/${selectedOrg.id}/details`)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                  <Button 
                    className="flex-1 h-12 bg-[#1E2A5E] hover:bg-[#1a2250] text-white font-bold rounded-xl"
                    onClick={() => navigate(`/admin/organizations/${selectedOrg.id}/members`)}
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Manage Members
                  </Button>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, subtext }: any) {
  const getColors = () => {
    switch(color) {
      case 'blue': return 'text-blue-600 bg-blue-50 border-blue-100';
      case 'green': return 'text-green-600 bg-green-50 border-green-100';
      case 'orange': return 'text-orange-600 bg-orange-50 border-orange-100';
      case 'emerald': return 'text-[#009A44] bg-[#F0FDF4] border-[#DCFCE7]';
      default: return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  return (
    <Card className="border-none shadow-sm bg-white overflow-hidden group hover:shadow-lg transition-all rounded-2xl">
      <CardContent className="p-5 sm:p-8">
        <div className="flex justify-between items-start mb-4">
          <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", getColors())}>
            <Icon className="h-6 w-6" />
          </div>
          <ChevronRight className="h-5 w-5 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <h3 className="text-3xl sm:text-4xl font-black text-[#0F172A] tracking-tighter mb-1">{value}</h3>
        <p className="text-[#64748B] text-xs uppercase font-black tracking-widest">{label}</p>
        <p className="text-slate-400 text-xs font-bold mt-1.5">{subtext}</p>
      </CardContent>
    </Card>
  );
}

function OrganizationTable({ organizations, type, onSelect }: any) {
  const getTypeLabel = (orgType: string) => {
    if (orgType === 'Issuer') return 'Issuer Org';
    if (orgType === 'Verifier') return 'Verifier Org';
    return orgType;
  };

  const getTypeBadgeColor = (orgType: string) => {
    if (orgType === 'Issuer') return 'bg-blue-50 text-blue-700 border-blue-100';
    if (orgType === 'Verifier') return 'bg-green-50 text-green-700 border-green-100';
    return 'bg-slate-50 text-slate-700 border-slate-100';
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader className="bg-slate-50/80 sticky top-0 z-10">
          <TableRow className="hover:bg-transparent border-slate-100 h-16">
            <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-xs px-6">Organization</TableHead>
            <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-xs">Contact</TableHead>
            <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-xs">Location</TableHead>
            <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-xs">Type</TableHead>
            <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-xs">Status</TableHead>
            <TableHead className="font-black text-[#64748B] uppercase tracking-widest text-xs text-right px-6">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {organizations.map((org: Organization) => (
            <TableRow 
              key={org.id} 
              className="group cursor-pointer border-slate-50 hover:bg-[#F1F5F9]/60 transition-all h-20"
              onClick={() => onSelect(org)}
            >
              <TableCell className="px-6">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "h-10 w-10 rounded-lg flex items-center justify-center font-black text-base shadow-sm border border-slate-100",
                    type === 'issuer' ? 'bg-blue-50 text-blue-600' : type === 'verifier' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'
                  )}>
                    {org.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-black text-[#0F172A] text-sm uppercase tracking-tight">{org.name}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span className="text-[#0F172A] font-semibold text-sm truncate">{org.official_email}</span>
                  {org.official_phone && <span className="text-slate-400 font-bold text-xs mt-0.5">{org.official_phone}</span>}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  {org.country && <span className="text-[#0F172A] font-semibold text-sm">{org.country}</span>}
                  {org.city && <span className="text-slate-400 font-bold text-xs">{org.city}</span>}
                </div>
              </TableCell>
              <TableCell>
                <Badge className={cn(
                  "px-3 py-1 rounded-full font-black text-xs border",
                  getTypeBadgeColor(org.organization_type || '')
                )}>
                  {getTypeLabel(org.organization_type || '')}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge className={cn(
                  "px-3 py-1 rounded-full font-black text-xs",
                  org.status === 'approved' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-orange-50 text-orange-700 border-orange-100'
                )}>
                  {org.status?.toUpperCase()}
                </Badge>
              </TableCell>
              <TableCell className="text-right px-6">
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-lg hover:bg-white hover:shadow-md transition-all">
                  <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-[#1E2A5E] transition-colors" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function EmptyState({ icon: Icon, label }: any) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center bg-slate-50/30 rounded-2xl m-6 border-2 border-dashed border-slate-100">
      <div className="h-16 w-16 bg-white rounded-2xl shadow-lg flex items-center justify-center mb-6 border border-slate-100">
        <Icon className="h-8 w-8 text-slate-300" />
      </div>
      <h3 className="text-xl font-black text-slate-900 mb-2 uppercase">{label}</h3>
      <p className="text-slate-400 font-bold max-w-xs text-sm">No organizations match your search criteria</p>
    </div>
  );
}
