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
  Users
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
    <div className="space-y-8 p-6 lg:p-8">
      {/* Header Section */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Issuer Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Manage and issue verified digital credentials.
          </p>
        </div>
        <Button 
          onClick={() => navigate('/issuer/issue')} 
          className="gap-2 bg-[#009A44] hover:bg-[#007A35] text-white font-semibold py-6 px-6"
        >
          <Plus className="w-5 h-5" />
          Issue Credential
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
              <div className="text-4xl text-blue-200">📋</div>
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
              <div className="text-4xl text-green-200">✅</div>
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
              <div className="text-4xl text-red-200">❌</div>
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
              <div className="text-4xl text-purple-200">⏳</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Quick Actions & Recent Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <Card className="border-l-4 border-l-[#009A44] shadow-lg">
            <CardHeader className="bg-gradient-to-r from-[#009A44]/5 to-transparent pb-6">
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#009A44]" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-[#009A44]/20 hover:bg-[#009A44]/5"
                onClick={() => navigate('/issuer/issue')}
              >
                <Plus className="w-4 h-4 text-[#009A44]" />
                <div className="text-left">
                  <p className="font-semibold text-sm">Issue Credential</p>
                  <p className="text-xs text-gray-600">Create new</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-[#009A44]/20 hover:bg-[#009A44]/5"
                onClick={() => navigate('/issuer/requests')}
              >
                <Activity className="w-4 h-4 text-[#009A44]" />
                <div className="text-left">
                  <p className="font-semibold text-sm">Request Queue</p>
                  <p className="text-xs text-gray-600">{stats.pendingRequests || 0} pending</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-[#009A44]/20 hover:bg-[#009A44]/5"
                onClick={() => navigate('/issuer/credentials')}
              >
                <FileText className="w-4 h-4 text-[#009A44]" />
                <div className="text-left">
                  <p className="font-semibold text-sm">View Credentials</p>
                  <p className="text-xs text-gray-600">Manage all</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-[#009A44]/20 hover:bg-[#009A44]/5"
                onClick={() => navigate('/issuer/reports')}
              >
                <BarChart3 className="w-4 h-4 text-[#009A44]" />
                <div className="text-left">
                  <p className="font-semibold text-sm">Reports</p>
                  <p className="text-xs text-gray-600">Analytics</p>
                </div>
              </Button>
            </CardContent>
          </Card>

          {/* Menu Cards */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-l-4 border-l-[#009A44]">
              <CardHeader className="bg-gradient-to-r from-[#009A44]/5 to-transparent pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#009A44]" />
                  Credential Management
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { label: 'View All Credentials', path: '/issuer/credentials' },
                  { label: 'Issue New', path: '/issuer/issue' },
                  { label: 'Credential Requests', path: '/issuer/requests' }
                ].map((item, i) => (
                  <Button 
                    key={i}
                    variant="ghost" 
                    className="w-full justify-between text-gray-700 hover:text-[#009A44] hover:bg-[#009A44]/5"
                    onClick={() => navigate(item.path)}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                ))}
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-[#009A44]">
              <CardHeader className="bg-gradient-to-r from-[#009A44]/5 to-transparent pb-4">
                <CardTitle className="text-base flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#009A44]" />
                  Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[
                  { label: 'Credential Types', path: '/issuer/credential-types' },
                  { label: 'Templates', path: '/issuer/templates' },
                  { label: 'Reports', path: '/issuer/reports' }
                ].map((item, i) => (
                  <Button 
                    key={i}
                    variant="ghost" 
                    className="w-full justify-between text-gray-700 hover:text-[#009A44] hover:bg-[#009A44]/5"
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
          <Card className="border-l-4 border-l-[#009A44]">
            <CardHeader className="bg-gradient-to-r from-[#009A44]/5 to-transparent pb-4">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="w-5 h-5 text-[#009A44]" />
                Organization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase">Name</p>
                <p className="text-sm font-medium text-gray-900 mt-1">{user?.organization?.name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase">Status</p>
                <Badge className="mt-1 bg-green-100 text-green-800 font-semibold">Approved</Badge>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase">Role</p>
                <p className="text-sm font-medium text-gray-900 mt-1 capitalize">{user?.role || 'N/A'}</p>
              </div>
            </CardContent>
          </Card>

          {/* Security Card */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-0 text-white">
            <CardContent className="pt-6 space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-[#009A44]" />
                  <h3 className="font-bold">Secure Issuance</h3>
                </div>
                <p className="text-sm text-gray-300">
                  All credentials are digitally signed and encrypted for maximum security.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-700 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-[#009A44]" />
                  <span>Digital signatures</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-[#009A44]" />
                  <span>Audit trail</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-[#009A44]" />
                  <span>Revocation support</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Activity */}
      {stats.recentActivity && stats.recentActivity.length > 0 && (
        <Card className="border-l-4 border-l-[#009A44]">
          <CardHeader className="bg-gradient-to-r from-[#009A44]/5 to-transparent pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#009A44]" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.recentActivity.slice(0, 5).map((activity: any, i: number) => (
              <div key={i} className="flex items-start justify-between py-3 border-b border-gray-200 last:border-b-0">
                <div className="flex items-start gap-3 flex-1">
                  {activity.type === 'issued' && <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />}
                  {activity.type === 'revoked' && <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />}
                  {activity.type === 'request_approved' && <FileCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />}
                  {activity.type === 'request_rejected' && <XCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                    {activity.user && <p className="text-xs text-gray-600 mt-1">by {activity.user}</p>}
                  </div>
                </div>
                <span className="text-xs text-gray-500 flex-shrink-0 ml-2">{activity.timestamp}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}