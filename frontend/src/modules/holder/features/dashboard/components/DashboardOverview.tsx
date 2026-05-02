import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertCircle, TrendingUp, Clock, CheckCircle, Eye } from 'lucide-react';
import type { DashboardStats, RecentActivity } from '../dashboard.types';

interface DashboardOverviewProps {
  stats?: DashboardStats;
  recentActivity?: RecentActivity[];
  isLoading?: boolean;
  onViewCredentials?: () => void;
  onViewRequests?: () => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  stats,
  recentActivity,
  isLoading = false,
  onViewCredentials,
  onViewRequests,
}) => {
  const chartData = [
    { month: 'Jan', credentials: 2, verifications: 1 },
    { month: 'Feb', credentials: 3, verifications: 2 },
    { month: 'Mar', credentials: 5, verifications: 3 },
    { month: 'Apr', credentials: 7, verifications: 5 },
    { month: 'May', credentials: 8, verifications: 6 },
    { month: 'Jun', credentials: 10, verifications: 8 },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'credential_issued':
        return <CheckCircle className="text-green-600" size={18} />;
      case 'credential_shared':
        return <Eye className="text-blue-600" size={18} />;
      case 'verification_requested':
        return <Clock className="text-orange-600" size={18} />;
      default:
        return <AlertCircle className="text-gray-600" size={18} />;
    }
  };

  const getActivityLabel = (type: string) => {
    switch (type) {
      case 'credential_issued':
        return 'Credential Issued';
      case 'credential_shared':
        return 'Credential Shared';
      case 'verification_requested':
        return 'Verification Requested';
      default:
        return 'Activity';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's your credential overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map(i => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <Skeleton className="h-8 w-1/2 mb-2" />
                  <Skeleton className="h-4 w-3/4" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          <>
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-blue-700">{stats?.totalCredentials || 0}</p>
                    <p className="text-sm text-blue-600">Total Credentials</p>
                  </div>
                  <TrendingUp className="text-blue-600" size={32} />
                </div>
              </CardContent>
            </Card>

            <Card className="border-green-200 bg-green-50">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-green-700">{stats?.activeCredentials || 0}</p>
                    <p className="text-sm text-green-600">Active</p>
                  </div>
                  <CheckCircle className="text-green-600" size={32} />
                </div>
              </CardContent>
            </Card>

            <Card className="border-orange-200 bg-orange-50">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-orange-700">{stats?.pendingVerifications || 0}</p>
                    <p className="text-sm text-orange-600">Pending Verifications</p>
                  </div>
                  <Clock className="text-orange-600" size={32} />
                </div>
              </CardContent>
            </Card>

            <Card className="border-purple-200 bg-purple-50">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-3xl font-bold text-purple-700">{stats?.totalShares || 0}</p>
                    <p className="text-sm text-purple-600">Shares</p>
                  </div>
                  <Eye className="text-purple-600" size={32} />
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Credentials Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Credentials Over Time</CardTitle>
            <CardDescription>Your credential growth this year</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="credentials"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ fill: '#3b82f6' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Verifications Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Verifications Over Time</CardTitle>
            <CardDescription>Your verification activity</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="verifications" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest credential and verification events</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-4 w-1/2 mb-2" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentActivity && recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.slice(0, 5).map((activity, idx) => (
                <div key={idx} className="flex items-start gap-4 pb-4 border-b last:border-b-0">
                  <div className="mt-1">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{getActivityLabel(activity.type)}</p>
                    <p className="text-sm text-gray-600">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(activity.timestamp).toLocaleString()}
                    </p>
                  </div>
                  {activity.metadata?.credentialType && (
                    <Badge variant="outline">{activity.metadata.credentialType}</Badge>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-600 py-8">No recent activity</p>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-2">Manage Credentials</h3>
            <p className="text-sm text-gray-600 mb-4">View, share, or delete your credentials</p>
            <Button onClick={onViewCredentials} className="w-full">
              Go to Credentials
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <h3 className="font-semibold mb-2">Verification Requests</h3>
            <p className="text-sm text-gray-600 mb-4">Review and respond to verification requests</p>
            <Button onClick={onViewRequests} className="w-full">
              View Requests
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
