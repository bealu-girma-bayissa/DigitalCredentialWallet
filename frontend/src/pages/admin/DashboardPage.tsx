import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, FileCheck, Activity } from 'lucide-react';
import { useDashboard } from '@/modules/admin/features/dashboard/dashboard.hook';
import { Loader } from '@/shared/components/Loader';

export function AdminDashboardPage() {
  const { stats, isLoading, error } = useDashboard();

  if (isLoading) {
    return <Loader fullScreen />;
  }

  if (error) {
    return (
      <div className="p-4 sm:p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">Error loading dashboard: {error}</p>
        </div>
      </div>
    );
  }

  const statsCards = [
    {
      title: 'Total Organizations',
      value: stats?.totalOrganizations?.toString() || '0',
      icon: Building2,
      change: 'Active organizations',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Total Users',
      value: stats?.totalUsers?.toString() || '0',
      icon: Users,
      change: `${stats?.activeUsers || 0} active`,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Issuers',
      value: stats?.totalIssuers?.toString() || '0',
      icon: FileCheck,
      change: 'Credential issuers',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Verifiers',
      value: stats?.totalVerifiers?.toString() || '0',
      icon: Activity,
      change: 'Credential verifiers',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-1 sm:mt-2 text-sm sm:text-base">Welcome to the Ethiopia Digital Credential Platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl sm:text-3xl font-bold text-gray-900">{stat.value}</div>
                <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* User Roles Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">User Roles Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { role: 'Admins', count: stats?.totalAdmins || 0, color: 'bg-red-500' },
                { role: 'Issuers', count: stats?.totalIssuers || 0, color: 'bg-purple-500' },
                { role: 'Verifiers', count: stats?.totalVerifiers || 0, color: 'bg-orange-500' },
                { role: 'Holders', count: stats?.totalHolders || 0, color: 'bg-blue-500' },
              ].map((item) => {
                const total = stats?.totalUsers || 1;
                const percentage = ((item.count / total) * 100).toFixed(1);
                return (
                  <div key={item.role} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-700">{item.role}</span>
                      <span className="text-gray-500">{item.count} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`${item.color} h-2 rounded-full transition-all`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg sm:text-xl">Recent System Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats?.recentActivity && stats.recentActivity.length > 0 ? (
                stats.recentActivity.slice(0, 5).map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 py-2 border-b last:border-0">
                    <div className="w-2 h-2 bg-[#009A44] rounded-full mt-2 flex-shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{activity.action_type}</p>
                      <p className="text-sm text-gray-500 truncate">{activity.actor_email}</p>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0">
                      {new Date(activity.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500 text-center py-4">No recent activity</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">System Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center p-3 sm:p-4 bg-gray-50 rounded-lg">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats?.totalOrganizations || 0}</p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">Organizations</p>
            </div>
            <div className="text-center p-3 sm:p-4 bg-gray-50 rounded-lg">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats?.totalUsers || 0}</p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">Total Users</p>
            </div>
            <div className="text-center p-3 sm:p-4 bg-gray-50 rounded-lg">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats?.activeUsers || 0}</p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">Active Users</p>
            </div>
            <div className="text-center p-3 sm:p-4 bg-gray-50 rounded-lg">
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats?.recentActivity?.length || 0}</p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">Recent Activities</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
