import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, FileCheck, Activity, TrendingUp, Clock, UserCheck, Plus, Settings, FileText, ArrowRight, ShieldCheck } from 'lucide-react';
import { useDashboard } from '@/modules/admin/features/dashboard/dashboard.hook';
import { Loader } from '@/shared/components/Loader';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export function AdminDashboardPage() {
  const { stats, isLoading, error } = useDashboard();
  const navigate = useNavigate();

  if (isLoading) {
    return <Loader fullScreen />;
  }

  if (error) {
    return (
      <div className="p-6 sm:p-8 lg:p-10">
        <div className="bg-rose-50 border border-rose-200 rounded-lg p-6 flex items-start gap-4">
          <div className="w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Activity className="h-5 w-5 text-rose-600" />
          </div>
          <div>
            <h3 className="font-semibold text-rose-900 mb-1">Unable to load dashboard</h3>
            <p className="text-sm text-rose-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const statsCards = [
    {
      title: 'Organizations',
      value: stats?.totalOrganizations?.toString() || '0',
      icon: Building2,
      description: 'Active organizations',
      iconBg: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
    },
    {
      title: 'Total Users',
      value: stats?.totalUsers?.toString() || '0',
      icon: Users,
      description: `${stats?.activeUsers || 0} currently active`,
      iconBg: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      title: 'Credential Issuers',
      value: stats?.totalIssuers?.toString() || '0',
      icon: FileCheck,
      description: 'Authorized to issue',
      iconBg: 'bg-violet-50',
      iconColor: 'text-violet-600',
    },
    {
      title: 'Verifiers',
      value: stats?.totalVerifiers?.toString() || '0',
      icon: ShieldCheck,
      description: 'Credential verifiers',
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="p-6 sm:p-8 lg:p-10">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">System Overview</h1>
              <p className="text-slate-600 text-sm mt-0.5">Monitor and manage the Ethiopia Digital Credential Platform</p>
            </div>
          </div>
        </div>

        {/* Stats Grid - Enhanced Design */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card 
                key={stat.title} 
                className="border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group bg-white cursor-pointer"
                title={`View ${stat.title.toLowerCase()} details`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-sm font-medium text-slate-600 mb-3">
                        {stat.title}
                      </CardTitle>
                      <div className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</div>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <UserCheck className="h-3 w-3" />
                        {stat.description}
                      </p>
                    </div>
                    <div className={`${stat.iconBg} p-3 rounded-lg group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className={`h-6 w-6 ${stat.iconColor}`} />
                    </div>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions Section */}
        <Card className="border border-slate-200 shadow-sm bg-white mb-8">
          <CardHeader className="border-b border-slate-100 bg-slate-50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold text-slate-900">Quick Actions</CardTitle>
                <p className="text-sm text-slate-600 mt-1">Common administrative tasks</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button
                variant="outline"
                className="h-auto flex flex-col items-start p-4 bg-indigo-50 border-indigo-200 hover:border-indigo-300 hover:bg-indigo-100 transition-all group"
                onClick={() => navigate('/admin/organizations')}
              >
                <div className="flex items-center gap-2 mb-2 w-full">
                  <div className="h-8 w-8 bg-indigo-200 rounded-lg flex items-center justify-center group-hover:bg-indigo-300 transition-colors">
                    <Building2 className="h-4 w-4 text-indigo-700" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-indigo-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <span className="font-semibold text-indigo-900 text-sm">Review Organizations</span>
                <span className="text-xs text-indigo-700 mt-1">Approve pending requests</span>
              </Button>

              <Button
                variant="outline"
                className="h-auto flex flex-col items-start p-4 bg-emerald-50 border-emerald-200 hover:border-emerald-300 hover:bg-emerald-100 transition-all group"
                onClick={() => navigate('/admin/users')}
              >
                <div className="flex items-center gap-2 mb-2 w-full">
                  <div className="h-8 w-8 bg-emerald-200 rounded-lg flex items-center justify-center group-hover:bg-emerald-300 transition-colors">
                    <Users className="h-4 w-4 text-emerald-700" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-emerald-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <span className="font-semibold text-emerald-900 text-sm">Manage Users</span>
                <span className="text-xs text-emerald-700 mt-1">View and edit user accounts</span>
              </Button>

              <Button
                variant="outline"
                className="h-auto flex flex-col items-start p-4 bg-violet-50 border-violet-200 hover:border-violet-300 hover:bg-violet-100 transition-all group"
                onClick={() => navigate('/admin/audit')}
              >
                <div className="flex items-center gap-2 mb-2 w-full">
                  <div className="h-8 w-8 bg-violet-200 rounded-lg flex items-center justify-center group-hover:bg-violet-300 transition-colors">
                    <FileText className="h-4 w-4 text-violet-700" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-violet-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <span className="font-semibold text-violet-900 text-sm">View Audit Logs</span>
                <span className="text-xs text-violet-700 mt-1">Track system activities</span>
              </Button>

              <Button
                variant="outline"
                className="h-auto flex flex-col items-start p-4 bg-amber-50 border-amber-200 hover:border-amber-300 hover:bg-amber-100 transition-all group"
                onClick={() => navigate('/admin/configuration')}
              >
                <div className="flex items-center gap-2 mb-2 w-full">
                  <div className="h-8 w-8 bg-amber-200 rounded-lg flex items-center justify-center group-hover:bg-amber-300 transition-colors">
                    <Settings className="h-4 w-4 text-amber-700" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-amber-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <span className="font-semibold text-amber-900 text-sm">System Settings</span>
                <span className="text-xs text-amber-700 mt-1">Configure platform</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* User Roles Distribution - Takes 2 columns */}
          <Card className="lg:col-span-2 border border-slate-200 shadow-sm bg-white">
            <CardHeader className="border-b border-slate-100 bg-slate-50">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-bold text-slate-900">User Roles Distribution</CardTitle>
                  <p className="text-sm text-slate-600 mt-1">Breakdown of users by role type</p>
                </div>
                <div className="h-10 w-10 bg-indigo-50 rounded-lg flex items-center justify-center">
                  <Users className="h-5 w-5 text-indigo-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-5">
                {[
                  { role: 'System Admins', count: stats?.totalAdmins || 0, color: 'bg-rose-500', icon: '👑' },
                  { role: 'Credential Issuers', count: stats?.totalIssuers || 0, color: 'bg-violet-500', icon: '📝' },
                  { role: 'Verifiers', count: stats?.totalVerifiers || 0, color: 'bg-amber-500', icon: '✓' },
                  { role: 'Credential Holders', count: stats?.totalHolders || 0, color: 'bg-indigo-500', icon: '👤' },
                ].map((item) => {
                  const total = stats?.totalUsers || 1;
                  const percentage = ((item.count / total) * 100).toFixed(1);
                  return (
                    <div key={item.role} className="group">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{item.icon}</span>
                          <span className="font-semibold text-slate-800">{item.role}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-slate-600">{item.count} users</span>
                          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">{percentage}%</span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`${item.color} h-2.5 rounded-full transition-all duration-500 ease-out`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats Summary */}
          <Card className="border border-slate-200 shadow-sm bg-white">
            <CardHeader className="border-b border-slate-100 bg-slate-50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-bold text-slate-900">Quick Stats</CardTitle>
                <div className="h-10 w-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-emerald-600" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-indigo-900">Organizations</span>
                    <Building2 className="h-4 w-4 text-indigo-600" />
                  </div>
                  <p className="text-2xl font-bold text-indigo-900">{stats?.totalOrganizations || 0}</p>
                  <p className="text-xs text-indigo-700 mt-1">Registered entities</p>
                </div>
                
                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-emerald-900">Active Users</span>
                    <UserCheck className="h-4 w-4 text-emerald-600" />
                  </div>
                  <p className="text-2xl font-bold text-emerald-900">{stats?.activeUsers || 0}</p>
                  <p className="text-xs text-emerald-700 mt-1">Currently online</p>
                </div>
                
                <div className="p-4 bg-violet-50 rounded-lg border border-violet-100">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-violet-900">Total Users</span>
                    <Users className="h-4 w-4 text-violet-600" />
                  </div>
                  <p className="text-2xl font-bold text-violet-900">{stats?.totalUsers || 0}</p>
                  <p className="text-xs text-violet-700 mt-1">All registered users</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="border border-slate-200 shadow-sm bg-white">
          <CardHeader className="border-b border-slate-100 bg-slate-50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold text-slate-900">Recent System Activity</CardTitle>
                <p className="text-sm text-slate-600 mt-1">Latest actions across the platform</p>
              </div>
              <div className="h-10 w-10 bg-amber-50 rounded-lg flex items-center justify-center">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {stats?.recentActivity && stats.recentActivity.length > 0 ? (
              <div className="space-y-3">
                {stats.recentActivity.slice(0, 6).map((activity, index) => (
                  <div 
                    key={activity.id} 
                    className="flex items-start gap-4 p-4 rounded-lg hover:bg-slate-50 transition-colors duration-200 border border-slate-100"
                  >
                    <div className="flex-shrink-0 mt-1">
                      <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
                        <span className="text-white text-xs font-bold">{index + 1}</span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 mb-1">{activity.action_type}</p>
                      <p className="text-sm text-slate-600 truncate">{activity.actor_email}</p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <div className="flex items-center gap-1 text-xs text-slate-600 bg-slate-100 px-2 py-1 rounded">
                        <Clock className="h-3 w-3" />
                        {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {new Date(activity.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Activity className="h-8 w-8 text-slate-400" />
                </div>
                <p className="text-slate-600 font-medium mb-1">No recent activity</p>
                <p className="text-sm text-slate-500">System activity will appear here once users start interacting</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
