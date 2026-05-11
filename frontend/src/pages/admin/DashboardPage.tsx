import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, Users, FileCheck, TrendingUp, UserCheck, FileText, BarChart3, CheckCircle, XCircle, Lock, Unlock, Search, ShieldCheck, Sparkles, ChevronRight, AlertCircle, Zap, Award } from 'lucide-react';
import { 
  useDashboardStats,
  usePendingIssuers,
  useApprovedIssuers,
  useRevokedIssuers,
  useApproveIssuer,
  useRevokeIssuer,
  useCredentials,
  useVerificationLogs,
  useDashboardUsers,
  useSuspendUser,
  useReactivateUser
} from '@/modules/admin/features/dashboard';
import { Loader } from '@/shared/components/Loader';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedIssuer, setSelectedIssuer] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [revocationReason, setRevocationReason] = useState('');
  const [suspensionReason, setSuspensionReason] = useState('');
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
  const [revocationDialogOpen, setRevocationDialogOpen] = useState(false);
  const [suspensionDialogOpen, setSuspensionDialogOpen] = useState(false);
  const [credentialSearch, setCredentialSearch] = useState('');
  const [verificationSearch, setVerificationSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // Queries
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: pendingIssuersData } = usePendingIssuers();
  const { data: approvedIssuersData } = useApprovedIssuers();
  const { data: revokedIssuersData } = useRevokedIssuers();
  const { data: credentialsData } = useCredentials();
  const { data: verificationsData } = useVerificationLogs();
  const { data: usersData } = useDashboardUsers();

  // Mutations
  const approveIssuerMutation = useApproveIssuer();
  const revokeIssuerMutation = useRevokeIssuer();
  const suspendUserMutation = useSuspendUser();
  const reactivateUserMutation = useReactivateUser();

  const handleApproveIssuer = async () => {
    if (!selectedIssuer || !approvalNotes.trim()) {
      toast.error('Please enter approval notes');
      return;
    }
    try {
      await approveIssuerMutation.mutateAsync({
        issuerId: selectedIssuer.id,
        notes: approvalNotes
      });
      toast.success('Issuer approved successfully');
      setApprovalDialogOpen(false);
      setSelectedIssuer(null);
      setApprovalNotes('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to approve issuer');
    }
  };

  const handleRevokeIssuer = async () => {
    if (!selectedIssuer || !revocationReason.trim()) {
      toast.error('Please enter revocation reason');
      return;
    }
    try {
      await revokeIssuerMutation.mutateAsync({
        issuerId: selectedIssuer.id,
        reason: revocationReason
      });
      toast.success('Issuer revoked successfully');
      setRevocationDialogOpen(false);
      setSelectedIssuer(null);
      setRevocationReason('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to revoke issuer');
    }
  };

  const handleSuspendUser = async () => {
    if (!selectedUser || !suspensionReason.trim()) {
      toast.error('Please enter suspension reason');
      return;
    }
    try {
      await suspendUserMutation.mutateAsync({
        userId: selectedUser.id,
        reason: suspensionReason
      });
      toast.success('User suspended successfully');
      setSuspensionDialogOpen(false);
      setSelectedUser(null);
      setSuspensionReason('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to suspend user');
    }
  };

  const handleReactivateUser = async (userId: string) => {
    try {
      await reactivateUserMutation.mutateAsync(userId);
      toast.success('User reactivated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to reactivate user');
    }
  };

  if (statsLoading) return <Loader />;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Welcome Header with Gradient */}
        <div className="relative overflow-hidden rounded-2xl bg-white border-2 border-slate-200 p-8 shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-100/50 rounded-full -ml-24 -mb-24 blur-2xl" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span className="text-indigo-600 text-sm font-medium">Welcome back</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              System Overview
            </h1>
            <p className="text-slate-600 text-sm md:text-base max-w-2xl">
              Monitor and manage the Ethiopia Digital Credential Platform
            </p>
          </div>
        </div>

        {/* Stats Grid - Modern Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Organizations */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-indigo-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-indigo-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Building2 className="w-6 h-6 text-indigo-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Issuers</p>
                <p className="text-3xl font-bold text-slate-800">{stats?.issuers || 0}</p>
                <p className="text-xs text-slate-500">Registered organizations</p>
              </div>
            </CardContent>
          </Card>

          {/* Total Users */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-emerald-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-emerald-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-6 h-6 text-emerald-600" />
                </div>
                <Badge className="bg-emerald-100 text-emerald-700 border-0">Active</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Total Users</p>
                <p className="text-3xl font-bold text-slate-800">{stats?.users?.total || 0}</p>
                <p className="text-xs text-slate-500">All registered users</p>
              </div>
            </CardContent>
          </Card>

          {/* Credentials */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-violet-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-violet-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <FileCheck className="w-6 h-6 text-violet-600" />
                </div>
                <AlertCircle className="w-5 h-5 text-violet-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Total Credentials</p>
                <p className="text-3xl font-bold text-slate-800">{stats?.credentials?.total || 0}</p>
                <p className="text-xs text-slate-500">Issued across platform</p>
              </div>
            </CardContent>
          </Card>

          {/* Verifications */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-amber-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-amber-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <ShieldCheck className="w-6 h-6 text-amber-600" />
                </div>
                <Badge className="bg-amber-100 text-amber-700 border-0">Verified</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Verifications</p>
                <p className="text-3xl font-bold text-slate-800">{stats?.verifications?.total || 0}</p>
                <p className="text-xs text-slate-500">Total verifications done</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Management Tabs */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
            <CardTitle className="text-lg font-bold text-slate-800">Platform Management</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="issuers">Issuers</TabsTrigger>
                <TabsTrigger value="credentials">Credentials</TabsTrigger>
                <TabsTrigger value="verifications">Verifications</TabsTrigger>
                <TabsTrigger value="users">Users</TabsTrigger>
              </TabsList>

              {/* Issuers Tab */}
              <TabsContent value="issuers" className="space-y-4 mt-6">
                {/* Pending Issuers */}
                {pendingIssuersData?.results && pendingIssuersData.results.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                        Pending Applications ({pendingIssuersData.results.length})
                      </h3>
                      <Badge className="bg-amber-100 text-amber-700 border-amber-200">New</Badge>
                    </div>
                    <div className="space-y-3">
                      {pendingIssuersData.results.map((issuer: any) => (
                        <div key={issuer.id} className="flex items-start justify-between p-4 rounded-xl border-2 border-amber-200 bg-amber-50/50 hover:border-amber-300 hover:bg-amber-50 transition-all">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <p className="font-semibold text-slate-800">{issuer.name}</p>
                              <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">{issuer.organization_type}</Badge>
                            </div>
                            <p className="text-sm text-slate-600">{issuer.description}</p>
                            <div className="grid grid-cols-2 gap-2 mt-3 text-sm">
                              <div>
                                <p className="text-xs text-slate-500">Email</p>
                                <p className="text-slate-700 font-medium">{issuer.email}</p>
                              </div>
                              <div>
                                <p className="text-xs text-slate-500">Phone</p>
                                <p className="text-slate-700 font-medium">{issuer.phone || 'N/A'}</p>
                              </div>
                              <div className="col-span-2">
                                <p className="text-xs text-slate-500">Website</p>
                                <p className="text-slate-700 font-medium">{issuer.website || 'N/A'}</p>
                              </div>
                            </div>
                            <p className="text-xs text-slate-500 mt-2">Applied: {new Date(issuer.created_at).toLocaleDateString()}</p>
                          </div>
                          <div className="flex gap-2 ml-4 flex-shrink-0">
                            <Button
                              size="sm"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white"
                              onClick={() => {
                                setSelectedIssuer(issuer);
                                setApprovalDialogOpen(true);
                              }}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-rose-300 text-rose-700 hover:bg-rose-50"
                              onClick={() => {
                                setSelectedIssuer(issuer);
                                setRevocationDialogOpen(true);
                              }}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Approved Issuers */}
                {approvedIssuersData?.results && approvedIssuersData.results.length > 0 && (
                  <div className="mt-6 pt-6 border-t">
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      Approved Issuers ({approvedIssuersData.results.length})
                    </h3>
                    <div className="space-y-3">
                      {approvedIssuersData.results.slice(0, 5).map((issuer: any) => (
                        <div key={issuer.id} className="flex items-start justify-between p-4 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all">
                          <div className="flex-1">
                            <p className="font-semibold text-slate-800">{issuer.name}</p>
                            <p className="text-sm text-slate-600 mt-1">{issuer.email}</p>
                            <p className="text-xs text-slate-500 mt-2">Approved: {new Date(issuer.updated_at).toLocaleDateString()}</p>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-rose-300 text-rose-700 hover:bg-rose-50"
                            onClick={() => {
                              setSelectedIssuer(issuer);
                              setRevocationDialogOpen(true);
                            }}
                          >
                            <Lock className="w-4 h-4 mr-1" />
                            Revoke
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Revoked Issuers */}
                {revokedIssuersData?.results && revokedIssuersData.results.length > 0 && (
                  <div className="mt-6 pt-6 border-t">
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-rose-600" />
                      Revoked Issuers ({revokedIssuersData.results.length})
                    </h3>
                    <div className="space-y-3">
                      {revokedIssuersData.results.slice(0, 5).map((issuer: any) => (
                        <div key={issuer.id} className="flex items-start justify-between p-4 rounded-xl border border-slate-200 bg-rose-50/30">
                          <div className="flex-1">
                            <p className="font-semibold text-slate-800">{issuer.name}</p>
                            <p className="text-sm text-slate-600 mt-1">{issuer.email}</p>
                            <p className="text-xs text-slate-500 mt-2">Revoked: {new Date(issuer.updated_at).toLocaleDateString()}</p>
                          </div>
                          <Badge className="bg-rose-100 text-rose-700 border-rose-200">Revoked</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* Credentials Tab */}
              <TabsContent value="credentials" className="space-y-4 mt-6">
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <Input
                    placeholder="Search credentials..."
                    value={credentialSearch}
                    onChange={(e) => setCredentialSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="space-y-3">
                  {credentialsData?.results && credentialsData.results.length > 0 ? (
                    credentialsData.results.slice(0, 10).map((cred: any) => (
                      <div key={cred.id} className="flex items-start justify-between p-4 rounded-xl border border-slate-200 hover:border-violet-300 hover:bg-violet-50/30 transition-all">
                        <div className="flex-1">
                          <p className="font-semibold text-slate-800">{cred.credential_uuid?.substring(0, 8)}...</p>
                          <p className="text-sm text-slate-600 mt-1">Issuer: {cred.issuer_name}</p>
                          <p className="text-sm text-slate-600">Holder: {cred.holder_name}</p>
                          <p className="text-xs text-slate-500 mt-2">Issued: {new Date(cred.issued_at).toLocaleDateString()}</p>
                        </div>
                        <Badge className={`${
                          cred.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                          cred.status === 'revoked' ? 'bg-rose-100 text-rose-700' :
                          cred.status === 'expired' ? 'bg-amber-100 text-amber-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {cred.status}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-slate-500 py-8">No credentials found</p>
                  )}
                </div>
              </TabsContent>

              {/* Verifications Tab */}
              <TabsContent value="verifications" className="space-y-4 mt-6">
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <Input
                    placeholder="Search verifications..."
                    value={verificationSearch}
                    onChange={(e) => setVerificationSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="space-y-3">
                  {verificationsData?.results && verificationsData.results.length > 0 ? (
                    verificationsData.results.slice(0, 10).map((log: any) => (
                      <div key={log.id} className="flex items-start justify-between p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all">
                        <div className="flex-1">
                          <p className="font-semibold text-slate-800">{log.verifier_name}</p>
                          <p className="text-sm text-slate-600 mt-1">Credential: {log.credential_id?.substring(0, 8)}...</p>
                          <p className="text-xs text-slate-500 mt-2">Verified: {new Date(log.verified_at).toLocaleString()}</p>
                        </div>
                        <Badge className={`${
                          log.verification_result === 'valid' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-rose-100 text-rose-700'
                        }`}>
                          {log.verification_result}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-slate-500 py-8">No verifications found</p>
                  )}
                </div>
              </TabsContent>

              {/* Users Tab */}
              <TabsContent value="users" className="space-y-4 mt-6">
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <Input
                    placeholder="Search users..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="space-y-3">
                  {usersData?.results && usersData.results.length > 0 ? (
                    usersData.results.slice(0, 10).map((user: any) => (
                      <div key={user.id} className="flex items-start justify-between p-4 rounded-xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all">
                        <div className="flex-1">
                          <p className="font-semibold text-slate-800">{user.username}</p>
                          <p className="text-sm text-slate-600 mt-1">{user.email}</p>
                          <p className="text-xs text-slate-500 mt-2">Role: {user.role}</p>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <Badge className={`${
                            user.is_active ? 'bg-emerald-100 text-emerald-700' :
                            'bg-rose-100 text-rose-700'
                          }`}>
                            {user.is_active ? 'Active' : 'Suspended'}
                          </Badge>
                          {user.is_active ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-rose-300 text-rose-700 hover:bg-rose-50"
                              onClick={() => {
                                setSelectedUser(user);
                                setSuspensionDialogOpen(true);
                              }}
                            >
                              <Lock className="w-4 h-4" />
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                              onClick={() => handleReactivateUser(user.id)}
                            >
                              <Unlock className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-slate-500 py-8">No users found</p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column - Quick Actions & Management */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Quick Actions - Modern Grid */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-indigo-600" />
                    Quick Actions
                  </CardTitle>
                  <Badge variant="outline" className="text-xs">4 shortcuts</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { 
                      icon: Building2, 
                      label: 'Review Organizations', 
                      desc: 'Approve pending requests',
                      color: 'indigo',
                      path: '/admin/organizations'
                    },
                    { 
                      icon: Users, 
                      label: 'Manage Users', 
                      desc: 'View and edit accounts',
                      color: 'emerald',
                      path: '/admin/users'
                    },
                    { 
                      icon: FileText, 
                      label: 'Audit Logs', 
                      desc: 'Track activities',
                      color: 'violet',
                      path: '/admin/audit'
                    },
                    { 
                      icon: BarChart3, 
                      label: 'Reports', 
                      desc: 'View analytics',
                      color: 'amber',
                      path: '/admin/reports'
                    }
                  ].map((action, i) => (
                    <button
                      key={i}
                      onClick={() => navigate(action.path)}
                      className="group relative p-4 rounded-xl border-2 hover:border-indigo-300 bg-white hover:bg-indigo-50/50 transition-all duration-200 text-left hover:shadow-md border-slate-200"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2.5 bg-indigo-100 rounded-lg group-hover:scale-110 transition-transform">
                          <action.icon className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 text-sm mb-0.5">{action.label}</p>
                          <p className="text-xs text-slate-600">{action.desc}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all flex-shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* User Roles Distribution */}
            <Card className="border-0 shadow-lg !bg-white">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Users className="w-5 h-5 text-indigo-600" />
                    User Roles Distribution
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6 !bg-white">
                <div className="space-y-5">
                  {[
                    { role: 'System Admins', count: stats?.users?.admins || 0, color: 'bg-rose-500', icon: '👑' },
                    { role: 'Credential Issuers', count: stats?.users?.issuers || 0, color: 'bg-violet-500', icon: '📝' },
                    { role: 'Verifiers', count: stats?.users?.verifiers || 0, color: 'bg-amber-500', icon: '✓' },
                    { role: 'Credential Holders', count: stats?.users?.holders || 0, color: 'bg-indigo-500', icon: '👤' },
                  ].map((item) => {
                    const total = stats?.users?.total || 1;
                    const percentage = ((item.count / total) * 100).toFixed(1);
                    return (
                      <div key={item.role}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{item.icon}</span>
                            <span className="font-semibold text-slate-800 text-sm">{item.role}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-slate-600">{item.count} users</span>
                            <Badge variant="outline" className="text-xs">{percentage}%</Badge>
                          </div>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`${item.color} h-2.5 rounded-full transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Info & Stats */}
          <div className="space-y-6">
            
            {/* Quick Stats */}
            <Card className="border-0 shadow-lg bg-white">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4 bg-white">
                <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-indigo-900">Issuers</span>
                    <Building2 className="h-4 w-4 text-indigo-600" />
                  </div>
                  <p className="text-2xl font-bold text-indigo-900">{stats?.issuers || 0}</p>
                  <p className="text-xs text-indigo-700 mt-1">Registered organizations</p>
                </div>
                
                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-emerald-900">Active Users</span>
                    <UserCheck className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="text-2xl font-bold text-emerald-900">{stats?.users?.active || 0}</p>
                  <p className="text-xs text-emerald-700 mt-1">Currently active</p>
                </div>
                
                <div className="p-4 bg-violet-50 rounded-lg border border-violet-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-violet-900">Total Users</span>
                    <Users className="h-4 w-4 text-violet-600" />
                  </div>
                  <p className="text-2xl font-bold text-violet-900">{stats?.users?.total || 0}</p>
                  <p className="text-xs text-violet-700 mt-1">All registered</p>
                </div>
              </CardContent>
            </Card>

            {/* Security Badge */}
            <Card className="border-0 shadow-lg bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12" />
              <CardContent className="p-6 relative z-10">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2.5 bg-white/20 rounded-lg backdrop-blur-sm">
                    <ShieldCheck className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg mb-1">Secure Platform</h3>
                    <p className="text-sm text-indigo-100">Enterprise-grade security</p>
                  </div>
                </div>
                <div className="space-y-2.5 pt-4 border-t border-white/20">
                  {['Digital signatures', 'Blockchain verified', 'Audit trail'].map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-white/90">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Performance Badge */}
            <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Award className="w-8 h-8 text-white/90" />
                  <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm">Platform</Badge>
                </div>
                <p className="text-3xl font-bold mb-1">{stats?.issuers || 0}</p>
                <p className="text-sm text-emerald-100">Issuers registered</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Pending Issuers Management */}
        {pendingIssuersData?.results && pendingIssuersData.results.length > 0 && (
          <Card className="border-0 shadow-lg !bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-indigo-600" />
                  Pending Issuer Applications ({pendingIssuersData.results.length})
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6 !bg-white">
              <div className="space-y-4">
                {pendingIssuersData.results.slice(0, 5).map((issuer: any) => (
                  <div key={issuer.id} className="flex items-start justify-between p-4 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 transition-all">
                    <div className="flex-1">
                      <p className="font-semibold text-slate-800">{issuer.name}</p>
                      <p className="text-sm text-slate-600 mt-1">{issuer.email}</p>
                      <p className="text-xs text-slate-500 mt-2">Applied: {new Date(issuer.created_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => {
                          setSelectedIssuer(issuer);
                          setApprovalDialogOpen(true);
                        }}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-rose-300 text-rose-700 hover:bg-rose-50"
                        onClick={() => {
                          setSelectedIssuer(issuer);
                          setRevocationDialogOpen(true);
                        }}
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Approval Dialog */}
      <Dialog open={approvalDialogOpen} onOpenChange={setApprovalDialogOpen}>
        <DialogContent className="max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800">Approve Issuer</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-sm font-medium text-slate-600">Organization</p>
              <p className="text-lg font-semibold text-slate-800 mt-1">{selectedIssuer?.name}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Approval Notes</Label>
              <textarea
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                placeholder="Enter approval notes..."
                className="w-full h-24 px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApprovalDialogOpen(false)}>Cancel</Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={handleApproveIssuer}
              disabled={approveIssuerMutation.isPending}
            >
              {approveIssuerMutation.isPending ? 'Approving...' : 'Approve'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Revocation Dialog */}
      <Dialog open={revocationDialogOpen} onOpenChange={setRevocationDialogOpen}>
        <DialogContent className="max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800">Reject Application</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-sm font-medium text-slate-600">Organization</p>
              <p className="text-lg font-semibold text-slate-800 mt-1">{selectedIssuer?.name}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Rejection Reason</Label>
              <textarea
                value={revocationReason}
                onChange={(e) => setRevocationReason(e.target.value)}
                placeholder="Enter rejection reason..."
                className="w-full h-24 px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRevocationDialogOpen(false)}>Cancel</Button>
            <Button
              className="bg-rose-600 hover:bg-rose-700"
              onClick={handleRevokeIssuer}
              disabled={revokeIssuerMutation.isPending}
            >
              {revokeIssuerMutation.isPending ? 'Rejecting...' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Suspension Dialog */}
      <Dialog open={suspensionDialogOpen} onOpenChange={setSuspensionDialogOpen}>
        <DialogContent className="max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800">Suspend User</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-sm font-medium text-slate-600">User</p>
              <p className="text-lg font-semibold text-slate-800 mt-1">{selectedUser?.email}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Suspension Reason</Label>
              <textarea
                value={suspensionReason}
                onChange={(e) => setSuspensionReason(e.target.value)}
                placeholder="Enter suspension reason..."
                className="w-full h-24 px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSuspensionDialogOpen(false)}>Cancel</Button>
            <Button
              className="bg-rose-600 hover:bg-rose-700"
              onClick={handleSuspendUser}
              disabled={suspendUserMutation.isPending}
            >
              {suspendUserMutation.isPending ? 'Suspending...' : 'Suspend'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
