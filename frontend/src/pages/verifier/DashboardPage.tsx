import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  RefreshCw,
  ArrowRight,
  TrendingUp,
  BarChart3,
  Settings
} from 'lucide-react';
import { useDashboard } from '@/modules/verifier/features/dashboard/dashboard.hook';
import { useVerifierProfile } from '@/modules/verifier/features/profile';
import { ProfileCard } from '@/modules/verifier/features/profile/components';
import { Loader } from '@/shared/components/Loader';
import { useNavigate } from 'react-router-dom';

export function VerifierDashboardPage() {
  const navigate = useNavigate();
  const { stats, isLoading, reload } = useDashboard();
  const { data: profile } = useVerifierProfile();

  const statCards = [
    {
      title: 'Total Verifications',
      value: stats?.total || 0,
      icon: ShieldCheck,
      color: 'text-[#009A44]',
      bgColor: 'bg-[#009A44]/10',
    },
    {
      title: 'Successful',
      value: stats?.success || 0,
      icon: CheckCircle2,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Failed',
      value: stats?.failure || 0,
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: 'Processing',
      value: stats?.processing || 0,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
  ];

  if (isLoading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome to your credential verification portal
          </p>
        </div>
        <Button variant="outline" onClick={reload} className="gap-2">
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="border-2 border-[#009A44]/10">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Success Rate Card */}
          <Card className="border-2 border-[#009A44]/20">
            <CardHeader className="bg-gradient-to-r from-[#009A44]/10 to-transparent">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#009A44]" />
                Success Rate
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-4xl font-bold text-gray-900">{stats?.success_rate || 0}%</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {stats?.success || 0} successful out of {stats?.total || 0} total
                  </p>
                </div>
                <div className="w-32 h-32 flex items-center justify-center">
                  <div className="relative w-24 h-24">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke="#e5e7eb"
                        strokeWidth="8"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke="#009A44"
                        strokeWidth="8"
                        strokeDasharray={`${(stats?.success_rate || 0) * 2.83} 283`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold text-gray-900">{stats?.success_rate || 0}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="hover:shadow-md transition-shadow cursor-pointer border-2 border-[#009A44]/10" onClick={() => navigate('/verifier/verify')}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-[#009A44]/10">
                    <ShieldCheck className="h-6 w-6 text-[#009A44]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">Verify Credential</h3>
                    <p className="text-sm text-gray-500">Scan QR or enter link</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer border-2 border-[#009A44]/10" onClick={() => navigate('/verifier/history')}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-[#009A44]/10">
                    <BarChart3 className="h-6 w-6 text-[#009A44]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">View History</h3>
                    <p className="text-sm text-gray-500">Past verifications</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Today's Activity */}
          <Card className="border-2 border-[#009A44]/20">
            <CardHeader className="bg-gradient-to-r from-[#009A44]/10 to-transparent">
              <CardTitle className="text-base">Today's Activity</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <span className="text-sm">Verified</span>
                </div>
                <span className="font-bold text-gray-900">{stats?.today_success || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <XCircle className="w-4 h-4 text-red-600" />
                  <span className="text-sm">Failed</span>
                </div>
                <span className="font-bold text-gray-900">{stats?.today_failure || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-4 h-4 text-yellow-600" />
                  <span className="text-sm">Pending</span>
                </div>
                <span className="font-bold text-gray-900">{stats?.today_processing || 0}</span>
              </div>
            </CardContent>
          </Card>

          {/* System Status */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">System Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">API Status</span>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-600"></div>
                  <span className="text-sm font-medium text-green-600">Operational</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Database</span>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-600"></div>
                  <span className="text-sm font-medium text-green-600">Connected</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Section */}
        {profile && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
            <div className="lg:col-span-2">
              <ProfileCard profile={profile} onEdit={() => navigate('/verifier/settings')} />
            </div>
            <div>
              <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-600 to-purple-700 text-gray-900">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-violet-100 mb-2">Quick Actions</p>
                      <Button
                        onClick={() => navigate('/verifier/settings')}
                        className="w-full bg-white text-violet-700 hover:bg-violet-50 font-semibold gap-2"
                      >
                        <Settings className="w-4 h-4" />
                        Manage Settings
                      </Button>
                    </div>
                    <div className="pt-4 border-t border-white/20">
                      <p className="text-sm text-violet-100 mb-2">Need Help?</p>
                      <p className="text-xs text-violet-200">
                        Visit our documentation or contact support for assistance with API integration.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
