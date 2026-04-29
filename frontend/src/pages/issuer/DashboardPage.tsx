import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/core/auth/useAuth';
import { useDashboard } from '@/modules/issuer/features/dashboard/dashboard.hook';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader } from '@/shared/components/Loader';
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
  Clock
} from 'lucide-react';

export function IssuerDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { stats, isLoading, error } = useDashboard(user?.organization_id ? String(user.organization_id) : undefined);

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
    <div className="space-y-8 p-6 lg:p-8 bg-slate-50 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">Issuer Dashboard</h1>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            Manage and issue verified digital credentials
          </p>
        </div>
        <Button 
          onClick={() => navigate('/issuer/issue')} 
          className="gap-2 bg-violet-600 hover:bg-violet-700 text-white font-semibold py-5 sm:py-6 px-5 sm:px-6 shadow-lg hover:shadow-xl transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Issue Credential</span>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200 hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-semibold uppercase">Total Credentials</p>
                <p className="text-3xl font-bold text-blue-900 mt-2">{stats.totalCredentials || 0}</p>
              </div>
              <div className="p-3 bg-blue-200/50 rounded-full">
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border border-green-200 hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-semibold uppercase">Active</p>
                <p className="text-3xl font-bold text-green-900 mt-2">{stats.activeCredentials || 0}</p>
              </div>
              <div className="p-3 bg-green-200/50 rounded-full">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100/50 border border-red-200 hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-semibold uppercase">Revoked</p>
                <p className="text-3xl font-bold text-red-900 mt-2">{stats.revokedCredentials || 0}</p>
              </div>
              <div className="p-3 bg-red-200/50 rounded-full">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 border border-purple-200 hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-semibold uppercase">Pending Requests</p>
                <p className="text-3xl font-bold text-purple-900 mt-2">{stats.pendingRequests || 0}</p>
              </div>
              <div className="p-3 bg-purple-200/50 rounded-full">
                <Clock className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Quick Actions & Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <Card className="shadow-sm border-2 border-violet-100 bg-white">
            <CardHeader className="bg-gradient-to-r from-violet-50 to-transparent pb-6 border-b border-slate-200">
              <CardTitle className="text-lg flex items-center gap-2 text-slate-900">
                <TrendingUp className="w-5 h-5 text-violet-600" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 pt-6">
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-violet-200 hover:bg-violet-50 bg-violet-50/50"
                onClick={() => navigate('/issuer/issue')}
              >
                <Plus className="w-4 h-4 text-violet-600" />
                <div className="text-left">
                  <p className="font-semibold text-sm text-slate-800">Issue Credential</p>
                  <p className="text-xs text-slate-600">Create new</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-violet-200 hover:bg-violet-50 bg-violet-50/50"
                onClick={() => navigate('/issuer/requests')}
              >
                <Activity className="w-4 h-4 text-violet-600" />
                <div className="text-left">
                  <p className="font-semibold text-sm text-slate-800">Request Queue</p>
                  <p className="text-xs text-slate-600">{stats.pendingRequests || 0} pending</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-violet-200 hover:bg-violet-50 bg-violet-50/50"
                onClick={() => navigate('/issuer/credentials')}
              >
                <FileText className="w-4 h-4 text-violet-600" />
                <div className="text-left">
                  <p className="font-semibold text-sm text-slate-800">View Credentials</p>
                  <p className="text-xs text-slate-600">Manage all</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-violet-200 hover:bg-violet-50 bg-violet-50/50"
                onClick={() => navigate('/issuer/reports')}
              >
                <BarChart3 className="w-4 h-4 text-violet-600" />
                <div className="text-left">
                  <p className="font-semibold text-sm text-slate-800">Reports</p>
                  <p className="text-xs text-slate-600">Analytics</p>
                </div>
              </Button>
            </CardContent>
          </Card>

          {/* Menu Cards */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="shadow-sm border-2 border-violet-100 bg-white">
              <CardHeader className="bg-gradient-to-r from-violet-50 to-transparent pb-4 border-b border-slate-200">
                <CardTitle className="text-base flex items-center gap-2 text-slate-900">
                  <FileText className="w-5 h-5 text-violet-600" />
                  Credential Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-4">
                {[
                  { label: 'View All Credentials', path: '/issuer/credentials' },
                  { label: 'Issue New', path: '/issuer/issue' },
                  { label: 'Credential Requests', path: '/issuer/requests' }
                ].map((item, i) => (
                  <Button 
                    key={i}
                    variant="ghost" 
                    className="w-full justify-between text-slate-700 hover:text-violet-600 hover:bg-violet-50"
                    onClick={() => navigate(item.path)}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ))}
              </CardContent>
            </Card>

            <Card className="shadow-sm border-2 border-violet-100 bg-white">
              <CardHeader className="bg-gradient-to-r from-violet-50 to-transparent pb-4 border-b border-slate-200">
                <CardTitle className="text-base flex items-center gap-2 text-slate-900">
                  <Layers className="w-5 h-5 text-violet-600" />
                  Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-4">
                {[
                  { label: 'Credential Types', path: '/issuer/credential-types' },
                  { label: 'Templates', path: '/issuer/templates' },
                  { label: 'Reports', path: '/issuer/reports' }
                ].map((item, i) => (
                  <Button 
                    key={i}
                    variant="ghost" 
                    className="w-full justify-between text-slate-700 hover:text-violet-600 hover:bg-violet-50"
                    onClick={() => navigate(item.path)}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right: Security & Organization Info */}
        <div className="space-y-6">
          {/* Organization Info */}
          <Card className="shadow-sm border-2 border-violet-100 bg-white">
            <CardHeader className="bg-gradient-to-r from-violet-50 to-transparent pb-4 border-b border-slate-200">
              <CardTitle className="text-base flex items-center gap-2 text-slate-900">
                <Users className="w-5 h-5 text-violet-600" />
                Organization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              <div>
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Name</p>
                <p className="text-sm font-medium text-slate-900 mt-1">{user?.organization?.name || 'N/A'}</p>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Status</p>
                <Badge className="mt-1 bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200">Approved</Badge>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Role</p>
                <p className="text-sm font-medium text-slate-900 mt-1 capitalize">{user?.role || 'N/A'}</p>
              </div>
            </CardContent>
          </Card>

          {/* Security Card */}
          <Card className="bg-gradient-to-br from-violet-600 to-violet-700 border-0 text-white shadow-lg">
            <CardContent className="pt-6 space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-violet-200" />
                  <h3 className="font-bold text-white">Secure Issuance</h3>
                </div>
                <p className="text-sm text-violet-100">
                  All credentials are digitally signed and encrypted for maximum security.
                </p>
              </div>
              <div className="pt-4 border-t border-violet-500 space-y-2">
                <div className="flex items-center gap-2 text-sm text-violet-50">
                  <CheckCircle className="w-4 h-4 text-violet-200" />
                  <span>Digital signatures</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-violet-50">
                  <CheckCircle className="w-4 h-4 text-violet-200" />
                  <span>Audit trail</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-violet-50">
                  <CheckCircle className="w-4 h-4 text-violet-200" />
                  <span>Revocation support</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Activity */}
      {stats.recentActivity && stats.recentActivity.length > 0 && (
        <Card className="shadow-sm border-2 border-violet-100 bg-white">
          <CardHeader className="bg-gradient-to-r from-violet-50 to-transparent pb-4 border-b border-slate-200">
            <CardTitle className="text-lg flex items-center gap-2 text-slate-900">
              <Activity className="w-5 h-5 text-violet-600" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            {stats.recentActivity.slice(0, 5).map((activity: any, i: number) => (
              <div key={i} className="flex items-start justify-between py-3 border-b border-slate-200 last:border-b-0">
                <div className="flex items-start gap-3 flex-1">
                  {activity.type === 'issued' && <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />}
                  {activity.type === 'revoked' && <XCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />}
                  {activity.type === 'request_approved' && <FileCheck className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />}
                  {activity.type === 'request_rejected' && <XCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">{activity.description}</p>
                    {activity.user && <p className="text-xs text-slate-600 mt-1">by {activity.user}</p>}
                  </div>
                </div>
                <span className="text-xs text-slate-500 flex-shrink-0 ml-2">{activity.timestamp}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}