import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Download,
  Activity,
  Briefcase,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  XCircle,
  AlertCircle
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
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

  const currentOrgs = activeTab === 'issuers' ? filteredIssuers : activeTab === 'verifiers' ? filteredVerifiers : filteredPending;

  if (isLoading) return <Loader />;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Welcome Header with Gradient */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/20 rounded-full -ml-24 -mb-24 blur-2xl" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-indigo-200" />
                <span className="text-indigo-200 text-sm font-medium">Organization Management</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white">
                Organizations
              </h1>
              <p className="text-indigo-100 text-sm md:text-base max-w-2xl">
                Manage credential issuers and verifiers across the platform
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <Button 
                onClick={loadData}
                size="lg"
                variant="outline"
                className="bg-white/10 text-white border-white/20 hover:bg-white/20 backdrop-blur-sm"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="bg-white/10 text-white border-white/20 hover:bg-white/20 backdrop-blur-sm"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Grid - Modern Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Issuers */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-indigo-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-indigo-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Briefcase className="w-6 h-6 text-indigo-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Total Issuers</p>
                <p className="text-3xl font-bold text-slate-800">{issuerOrgs.length}</p>
                <p className="text-xs text-slate-500">Credential issuers</p>
              </div>
            </CardContent>
          </Card>

          {/* Total Verifiers */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-emerald-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-emerald-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <ShieldCheck className="w-6 h-6 text-emerald-600" />
                </div>
                <Badge className="bg-emerald-100 text-emerald-700 border-0">Active</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Total Verifiers</p>
                <p className="text-3xl font-bold text-slate-800">{verifierOrgs.length}</p>
                <p className="text-xs text-slate-500">Credential verifiers</p>
              </div>
            </CardContent>
          </Card>

          {/* Pending Review */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-amber-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-amber-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
                {pendingOrgs.length > 0 && (
                  <Badge className="bg-amber-100 text-amber-700 border-0 animate-pulse">{pendingOrgs.length}</Badge>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Pending Review</p>
                <p className="text-3xl font-bold text-slate-800">{pendingOrgs.length}</p>
                <p className="text-xs text-slate-500">Awaiting approval</p>
              </div>
            </CardContent>
          </Card>

          {/* Total Active */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-violet-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-violet-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Activity className="w-6 h-6 text-violet-600" />
                </div>
                <AlertCircle className="w-5 h-5 text-violet-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Total Active</p>
                <p className="text-3xl font-bold text-slate-800">{issuerOrgs.length + verifierOrgs.length}</p>
                <p className="text-xs text-slate-500">All organizations</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs and Content */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {[
                  { id: 'issuers', label: 'Issuers', icon: Briefcase, count: issuerOrgs.length, color: 'indigo' },
                  { id: 'verifiers', label: 'Verifiers', icon: ShieldCheck, count: verifierOrgs.length, color: 'emerald' },
                  { id: 'pending', label: 'Pending', icon: Clock, count: pendingOrgs.length, color: 'amber' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg transition-all",
                      activeTab === tab.id
                        ? `bg-${tab.color}-100 text-${tab.color}-700`
                        : 'text-slate-600 hover:bg-slate-100'
                    )}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span className="font-semibold text-sm">{tab.label}</span>
                    <Badge variant="outline" className="text-xs">{tab.count}</Badge>
                  </button>
                ))}
              </div>
              
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  placeholder="Search organizations..." 
                  className="pl-10 h-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {currentOrgs.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building2 className="h-8 w-8 text-slate-400" />
                </div>
                <p className="text-slate-600 font-medium mb-1">No organizations found</p>
                <p className="text-sm text-slate-500">Try adjusting your search criteria</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {currentOrgs.map((org) => (
                  <div
                    key={org.id}
                    onClick={() => setSelectedOrg(org)}
                    className="group p-4 border-2 border-slate-200 rounded-xl cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all bg-white"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className={cn(
                          "p-3 rounded-xl",
                          activeTab === 'issuers' ? 'bg-indigo-100' : activeTab === 'verifiers' ? 'bg-emerald-100' : 'bg-amber-100'
                        )}>
                          {activeTab === 'issuers' ? (
                            <Briefcase className="w-6 h-6 text-indigo-600" />
                          ) : activeTab === 'verifiers' ? (
                            <ShieldCheck className="w-6 h-6 text-emerald-600" />
                          ) : (
                            <Clock className="w-6 h-6 text-amber-600" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-slate-800 mb-1">{org.name}</h3>
                          <div className="flex items-center gap-4 text-sm text-slate-600">
                            <div className="flex items-center gap-1">
                              <Mail className="w-4 h-4" />
                              <span>{org.official_email}</span>
                            </div>
                            {org.country && (
                              <div className="flex items-center gap-1">
                                <MapPin className="w-4 h-4" />
                                <span>{org.country}</span>
                              </div>
                            )}
                          </div>
                          <div className="mt-2 flex gap-2">
                            <Badge className={cn(
                              "text-xs",
                              org.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                            )}>
                              {org.status}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {org.organization_type}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Details Sheet */}
      <Sheet open={!!selectedOrg} onOpenChange={(open) => !open && setSelectedOrg(null)}>
        <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
          {selectedOrg && (
            <div className="space-y-6">
              <SheetHeader>
                <div className="flex items-start justify-between mb-4">
                  <div className={cn(
                    "p-3 rounded-xl",
                    selectedOrg.organization_type === 'Issuer' ? 'bg-indigo-100' : 'bg-emerald-100'
                  )}>
                    {selectedOrg.organization_type === 'Issuer' ? (
                      <Briefcase className="w-6 h-6 text-indigo-600" />
                    ) : (
                      <ShieldCheck className="w-6 h-6 text-emerald-600" />
                    )}
                  </div>
                  <Badge className={cn(
                    selectedOrg.status === 'approved' ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white'
                  )}>
                    {selectedOrg.status}
                  </Badge>
                </div>
                <SheetTitle className="text-2xl font-bold">{selectedOrg.name}</SheetTitle>
                <p className="text-sm text-slate-600">{selectedOrg.organization_type}</p>
              </SheetHeader>

              <div className="space-y-6">
                {/* Contact */}
                <div>
                  <h3 className="text-sm font-bold text-slate-500 uppercase mb-3">Contact Information</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <span className="text-sm">{selectedOrg.official_email}</span>
                    </div>
                    {selectedOrg.official_phone && (
                      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                        <span className="text-sm">{selectedOrg.official_phone}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Location */}
                {selectedOrg.country && (
                  <div>
                    <h3 className="text-sm font-bold text-slate-500 uppercase mb-3">Location</h3>
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-slate-400" />
                        <span className="text-sm">{selectedOrg.country}</span>
                      </div>
                      {selectedOrg.city && <p className="text-sm text-slate-600 mt-1">{selectedOrg.city}</p>}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="space-y-3 pt-4 border-t">
                  {activeTab === 'pending' && (
                    <div className="flex gap-3">
                      <Button 
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => handleApproveOrg(selectedOrg.id)}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Approve
                      </Button>
                      <Button 
                        className="flex-1 bg-rose-600 hover:bg-rose-700"
                        onClick={() => handleRejectOrg(selectedOrg.id)}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  )}
                  <div className="flex gap-3">
                    <Button 
                      variant="outline"
                      className="flex-1"
                      onClick={() => navigate(`/admin/organizations/${selectedOrg.id}/details`)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                    <Button 
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                      onClick={() => navigate(`/admin/organizations/${selectedOrg.id}/members`)}
                    >
                      <Users className="w-4 h-4 mr-2" />
                      Members
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
