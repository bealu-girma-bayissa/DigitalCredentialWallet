import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/providers/AuthProvider';
import { useDashboard } from '@/modules/issuer/features/dashboard/dashboard.hook';
import { useIssuerProfile, useSignatories } from '@/modules/issuer/features/profile';
import { NotificationCenter } from '@/modules/issuer/features/notifications/components/NotificationCenter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader } from '@/shared/components/Loader';
import { IssueCredentialModal } from '@/modules/issuer/features/issue/components/IssueCredentialModal';
import { ProfileCard, SignatoryList, AddSignatoryDialog } from '@/modules/issuer/features/profile/components';
import { 
  FileText, 
  CheckCircle, 
  XCircle, 
  Plus,
  Activity,
  BarChart3,
  Layers,
  ArrowRight,
  FileCheck,
  TrendingUp,
  Shield,
  Users,
  Clock,
  Zap,
  Award,
  AlertCircle,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export function IssuerDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { stats, isLoading, error } = useDashboard(user?.organization_id ? String(user.organization_id) : undefined);
  const { data: profile } = useIssuerProfile();
  const { data: signatories } = useSignatories();
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isAddSignatoryOpen, setIsAddSignatoryOpen] = useState(false);

  if (isLoading) return <Loader />;
  if (error) return (
    <div className="p-8 text-center">
      <div className="text-red-500 font-semibold mb-4">Error: {error}</div>
      <Button onClick={() => window.location.reload()}>Retry</Button>
    </div>
  );
  if (!stats) return (
    <div className="p-8 text-center">
      <div className="text-gray-500 font-semibold">No data available</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Welcome Header with Gradient */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-violet-950 to-slate-900 p-8 shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/20 rounded-full -ml-24 -mb-24 blur-2xl" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-violet-200" />
                <span className="text-violet-200 text-sm font-medium">Welcome back</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white">
                {user?.organization?.name || 'Issuer Dashboard'}
              </h1>
              <p className="text-violet-100 text-sm md:text-base max-w-2xl">
                Manage your digital credentials, track issuance activity, and monitor your organization's performance
              </p>
            </div>
            
            <Button 
              onClick={() => setIsIssueModalOpen(true)}
              size="lg"
              className="bg-white text-violet-700 hover:bg-violet-50 font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105 gap-2 px-6 py-6 rounded-xl"
            >
              <Plus className="w-5 h-5" />
              Issue New Credential
            </Button>
          </div>
        </div>

        {/* Stats Grid - Modern Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Credentials */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-violet-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-violet-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <FileText className="w-6 h-6 text-violet-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Total Issued</p>
                <p className="text-3xl font-bold text-slate-800">{stats.totalCredentials || 0}</p>
                <p className="text-xs text-slate-500">All time credentials</p>
              </div>
            </CardContent>
          </Card>

          {/* Active Credentials */}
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
                <p className="text-sm font-medium text-slate-600">Active Now</p>
                <p className="text-3xl font-bold text-slate-800">{stats.activeCredentials || 0}</p>
                <p className="text-xs text-slate-500">Currently valid</p>
              </div>
            </CardContent>
          </Card>

          {/* Revoked */}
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
                <p className="text-sm font-medium text-slate-600">Revoked</p>
                <p className="text-3xl font-bold text-slate-800">{stats.revokedCredentials || 0}</p>
                <p className="text-xs text-slate-500">Invalidated</p>
              </div>
            </CardContent>
          </Card>

          {/* Pending Requests */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-amber-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-amber-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
                {stats.pendingRequests > 0 && (
                  <Badge className="bg-amber-100 text-amber-700 border-0 animate-pulse">{stats.pendingRequests}</Badge>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Pending</p>
                <p className="text-3xl font-bold text-slate-800">{stats.pendingRequests || 0}</p>
                <p className="text-xs text-slate-500">Awaiting action</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column - Quick Actions & Management */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Quick Actions - Modern Grid */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-violet-600" />
                    Quick Actions
                  </CardTitle>
                  <Badge variant="outline" className="text-xs">4 shortcuts</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { 
                      icon: Plus, 
                      label: 'Issue Credential', 
                      desc: 'Create new credential',
                      color: 'violet',
                      action: () => setIsIssueModalOpen(true)
                    },
                    { 
                      icon: Activity, 
                      label: 'Request Queue', 
                      desc: `${stats.pendingRequests || 0} pending`,
                      color: 'amber',
                      action: () => navigate('/issuer/requests')
                    },
                    { 
                      icon: FileText, 
                      label: 'All Credentials', 
                      desc: 'View & manage',
                      color: 'emerald',
                      action: () => navigate('/issuer/credentials')
                    },
                    { 
                      icon: BarChart3, 
                      label: 'Analytics', 
                      desc: 'View reports',
                      color: 'indigo',
                      action: () => navigate('/issuer/reports')
                    }
                  ].map((action, i) => (
                    <button
                      key={i}
                      onClick={action.action}
                      className="group relative p-4 rounded-xl border-2 hover:border-violet-300 bg-white hover:bg-violet-50/50 transition-all duration-200 text-left hover:shadow-md border-slate-200"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2.5 bg-violet-100 rounded-lg group-hover:scale-110 transition-transform">
                          <action.icon className="w-5 h-5 text-violet-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 text-sm mb-0.5">{action.label}</p>
                          <p className="text-xs text-slate-600">{action.desc}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-violet-600 group-hover:translate-x-1 transition-all flex-shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Management Sections */}
            <div className="grid sm:grid-cols-2 gap-4">
              {/* Credential Management */}
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="border-b bg-gradient-to-r from-violet-50 to-white pb-4">
                  <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-violet-600" />
                    Credentials
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-1">
                  {[
                    { label: 'View All', path: '/issuer/credentials', count: stats.totalCredentials },
                    { label: 'Issue New', action: () => setIsIssueModalOpen(true) },
                    { label: 'Requests', path: '/issuer/requests', count: stats.pendingRequests }
                  ].map((item, i) => (
                    <button
                      key={i}
                      onClick={item.action || (() => navigate(item.path!))}
                      className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-violet-50 transition-colors group text-left bg-white"
                    >
                      <span className="text-sm font-medium text-slate-700 group-hover:text-violet-700">{item.label}</span>
                      <div className="flex items-center gap-2">
                        {item.count !== undefined && (
                          <Badge variant="outline" className="text-xs">{item.count}</Badge>
                        )}
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-violet-600 group-hover:translate-x-1 transition-all" />
                      </div>
                    </button>
                  ))}
                </CardContent>
              </Card>

              {/* Configuration */}
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="border-b bg-gradient-to-r from-indigo-50 to-white pb-4">
                  <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-1">
                  {[
                    { label: 'Credential Types', path: '/issuer/credential-types' },
                    { label: 'Templates', path: '/issuer/templates' },
                    { label: 'Settings', path: '/issuer/settings' }
                  ].map((item, i) => (
                    <button
                      key={i}
                      onClick={() => navigate(item.path)}
                      className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-indigo-50 transition-colors group text-left bg-white"
                    >
                      <span className="text-sm font-medium text-slate-700 group-hover:text-indigo-700">{item.label}</span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
                    </button>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Column - Info & Activity */}
          <div className="space-y-6">
            
            {/* Notifications */}
            <NotificationCenter />
            
            {/* Organization Card */}
            <Card className="border-0 shadow-lg bg-white">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Users className="w-4 h-4 text-violet-600" />
                  Organization
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4 bg-white">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Name</p>
                  <p className="text-sm font-semibold text-slate-800">{user?.organization?.name || 'N/A'}</p>
                </div>
                <div className="pt-3 border-t border-slate-200">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Status</p>
                  <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 font-semibold">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Verified
                  </Badge>
                </div>
                <div className="pt-3 border-t border-slate-200">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Your Role</p>
                  <p className="text-sm font-semibold text-slate-800 capitalize">{user?.role || 'Issuer'}</p>
                </div>
              </CardContent>
            </Card>

            {/* Security Badge */}
            <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-600 via-violet-700 to-purple-700 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12" />
              <CardContent className="p-6 relative z-10">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2.5 bg-white/20 rounded-lg backdrop-blur-sm">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg mb-1">Secure Platform</h3>
                    <p className="text-sm text-violet-100">Enterprise-grade security</p>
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
                  <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm">This Month</Badge>
                </div>
                <p className="text-3xl font-bold mb-1">{stats.activeCredentials || 0}</p>
                <p className="text-sm text-emerald-100">Active credentials issued</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Activity */}
        {stats.recentActivity && stats.recentActivity.length > 0 && (
          <Card className="border-0 shadow-lg">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-violet-600" />
                  Recent Activity
                </CardTitle>
                <Button variant="ghost" size="sm" className="text-violet-600 hover:text-violet-700">
                  View all
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {stats.recentActivity.slice(0, 5).map((activity: any, i: number) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className={`p-2 rounded-lg flex-shrink-0 ${
                      activity.type === 'issued' ? 'bg-emerald-100' :
                      activity.type === 'revoked' ? 'bg-rose-100' :
                      activity.type === 'request_approved' ? 'bg-indigo-100' :
                      'bg-amber-100'
                    }`}>
                      {activity.type === 'issued' && <CheckCircle className="w-4 h-4 text-emerald-600" />}
                      {activity.type === 'revoked' && <XCircle className="w-4 h-4 text-rose-600" />}
                      {activity.type === 'request_approved' && <FileCheck className="w-4 h-4 text-indigo-600" />}
                      {activity.type === 'request_rejected' && <XCircle className="w-4 h-4 text-amber-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 mb-1">{activity.description}</p>
                      {activity.user && (
                        <p className="text-xs text-slate-500">by {activity.user}</p>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 font-medium flex-shrink-0">{activity.timestamp}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Issue Credential Modal */}
      <IssueCredentialModal open={isIssueModalOpen} onOpenChange={setIsIssueModalOpen} />

      {/* Profile & Signatories Section */}
      {profile && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          <div className="lg:col-span-2">
            <ProfileCard profile={profile} />
          </div>
          <div>
            {signatories && (
              <SignatoryList
                signatories={signatories}
                onAdd={() => setIsAddSignatoryOpen(true)}
              />
            )}
          </div>
        </div>
      )}

      <AddSignatoryDialog open={isAddSignatoryOpen} onOpenChange={setIsAddSignatoryOpen} />
    </div>
  );
}
