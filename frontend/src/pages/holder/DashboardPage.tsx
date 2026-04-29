/**
 * Holder Dashboard Page
 * 
 * Professional dashboard for credential holders
 * Overview of credentials, shares, and recent activity
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useDashboardStats,
  useRecentActivity,
  useCredentials,
  useShares,
} from '@/modules/holder';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Wallet,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Plus,
  Share2,
  Eye,
  Clock,
  Shield,
  ArrowRight,
  FileText,
  Activity,
  Lock,
  Zap
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: activity, isLoading: activityLoading } = useRecentActivity();
  const { data: credentials = [] } = useCredentials();
  const { data: shares = [] } = useShares();

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-gray-500 text-center">
          <div className="animate-spin mb-3">⏳</div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const activeShares = shares.filter(
    (share) => new Date(share.expiresAt) > new Date()
  );

  const recentCredentials = credentials.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-gray-600 mt-2">
            Manage your digital credentials and shares in one place.
          </p>
        </div>
        <Button 
          className="gap-2 bg-[#2EC4B6] hover:bg-[#1ABC9C] text-white font-semibold py-6 px-6"
          onClick={() => navigate('/holder/request-credential')}
        >
          <Plus className="w-5 h-5" />
          Request Credential
        </Button>
      </div>

       {/* Stats Grid */}
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
         {statsLoading ? (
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
             <Card className="border-l-4 border-l-[#2EC4B6] bg-gradient-to-br from-[#2EC4B6]/5 to-transparent hover:shadow-lg transition-all">
               <CardContent className="pt-6">
                 <div className="flex items-center justify-between">
                   <div>
                     <p className="text-sm text-[#2EC4B6] font-semibold uppercase tracking-wide">Total Credentials</p>
                     <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalCredentials || 0}</p>
                   </div>
                   <div className="h-16 w-16 rounded-full bg-gradient-to-br from-[#2EC4B6] to-[#1ABC9C] flex items-center justify-center shadow-lg">
                     <Wallet className="text-white" size={32} />
                   </div>
                 </div>
               </CardContent>
             </Card>

             <Card className="border-l-4 border-l-emerald-500 bg-gradient-to-br from-emerald-50 to-transparent hover:shadow-lg transition-all">
               <CardContent className="pt-6">
                 <div className="flex items-center justify-between">
                   <div>
                     <p className="text-sm text-emerald-600 font-semibold uppercase tracking-wide">Active</p>
                     <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.activeCredentials || 0}</p>
                   </div>
                   <div className="h-16 w-16 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg">
                     <CheckCircle className="text-white" size={32} />
                   </div>
                 </div>
               </CardContent>
             </Card>

             <Card className="border-l-4 border-l-orange-500 bg-gradient-to-br from-orange-50 to-transparent hover:shadow-lg transition-all">
               <CardContent className="pt-6">
                 <div className="flex items-center justify-between">
                   <div>
                     <p className="text-sm text-orange-600 font-semibold uppercase tracking-wide">Expiring Soon</p>
                     <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.expiredCredentials || 0}</p>
                   </div>
                   <div className="h-16 w-16 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center shadow-lg">
                     <AlertCircle className="text-white" size={32} />
                   </div>
                 </div>
               </CardContent>
             </Card>

             <Card className="border-l-4 border-l-indigo-500 bg-gradient-to-br from-indigo-50 to-transparent hover:shadow-lg transition-all">
               <CardContent className="pt-6">
                 <div className="flex items-center justify-between">
                   <div>
                     <p className="text-sm text-indigo-600 font-semibold uppercase tracking-wide">Active Shares</p>
                     <p className="text-3xl font-bold text-gray-900 mt-2">{activeShares.length}</p>
                   </div>
                   <div className="h-16 w-16 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center shadow-lg">
                     <Share2 className="text-white" size={32} />
                   </div>
                 </div>
               </CardContent>
             </Card>
           </>
         )}
       </div>


      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Quick Actions & Recent Credentials */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <Card className="border-l-4 border-l-[#2EC4B6] shadow-lg">
            <CardHeader className="bg-gradient-to-r from-[#2EC4B6]/5 to-transparent pb-6">
              <CardTitle className="text-lg flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#2EC4B6]" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-[#2EC4B6]/20 hover:bg-[#2EC4B6]/5"
                onClick={() => navigate('/holder/credentials')}
              >
                <FileText className="w-4 h-4 text-[#2EC4B6]" />
                <div className="text-left">
                  <p className="font-semibold text-sm">View Credentials</p>
                  <p className="text-xs text-gray-600">Manage all documents</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-[#2EC4B6]/20 hover:bg-[#2EC4B6]/5"
                onClick={() => navigate('/holder/shares')}
              >
                <Share2 className="w-4 h-4 text-[#2EC4B6]" />
                <div className="text-left">
                  <p className="font-semibold text-sm">Share Credential</p>
                  <p className="text-xs text-gray-600">Create new share</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-[#2EC4B6]/20 hover:bg-[#2EC4B6]/5"
                onClick={() => navigate('/holder/request-credential')}
              >
                <Plus className="w-4 h-4 text-[#2EC4B6]" />
                <div className="text-left">
                  <p className="font-semibold text-sm">Request Credential</p>
                  <p className="text-xs text-gray-600">Add new document</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-[#2EC4B6]/20 hover:bg-[#2EC4B6]/5"
                onClick={() => navigate('/holder/settings')}
              >
                <Shield className="w-4 h-4 text-[#2EC4B6]" />
                <div className="text-left">
                  <p className="font-semibold text-sm">Settings</p>
                  <p className="text-xs text-gray-600">Manage account</p>
                </div>
              </Button>
            </CardContent>
          </Card>

          {/* Recent Credentials */}
          <Card className="border-l-4 border-l-[#2EC4B6]">
            <CardHeader className="bg-gradient-to-r from-[#2EC4B6]/5 to-transparent pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#2EC4B6]" />
                  Recent Credentials
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/holder/credentials')}
                  className="text-[#2EC4B6] hover:text-[#1ABC9C] gap-1"
                >
                  View All <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentCredentials.length > 0 ? (
                recentCredentials.map((credential) => (
                  <div
                    key={credential.credential_id || credential.id}
                    className="p-4 border border-gray-200 rounded-lg hover:border-[#2EC4B6] hover:bg-[#2EC4B6]/5 transition-all cursor-pointer"
                    onClick={() =>
                      navigate(`/holder/credentials/${credential.credential_id || credential.id}`)
                    }
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{credential.type}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          {credential.organization?.name || credential.issuer?.name || 'Unknown Issuer'}
                        </p>
                      </div>
                      <Badge
                        className={
                          credential.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : credential.status === 'expired'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }
                      >
                        {credential.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Issued: {credential.issued_at ? new Date(credential.issued_at).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p>No credentials yet</p>
                  <Button
                    size="sm"
                    className="mt-3 bg-[#2EC4B6] hover:bg-[#1ABC9C]"
                    onClick={() => navigate('/holder/request-credential')}
                  >
                    Request Your First Credential
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Security & Activity */}
        <div className="space-y-6">
          {/* Security Card */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-0 text-white">
            <CardContent className="pt-6 space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Lock className="w-5 h-5 text-[#2EC4B6]" />
                  <h3 className="font-bold">Your Data is Secure</h3>
                </div>
                <p className="text-sm text-gray-300">
                  All credentials are encrypted and stored securely. You control who sees your data.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-700 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-[#2EC4B6]" />
                  <span>End-to-end encryption</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-[#2EC4B6]" />
                  <span>Revoke access anytime</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-[#2EC4B6]" />
                  <span>Full audit trail</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="border-l-4 border-l-[#2EC4B6]">
            <CardHeader className="bg-gradient-to-r from-[#2EC4B6]/5 to-transparent pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#2EC4B6]" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activityLoading ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="animate-spin mb-2">⏳</div>
                  <p className="text-sm">Loading activity...</p>
                </div>
              ) : activity && activity.length > 0 ? (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {activity.map((item: any, index: number) => (
                    <div
                      key={index}
                      className="pb-3 border-b border-gray-200 last:border-b-0"
                    >
                      <p className="font-medium text-sm text-gray-900">{item.title}</p>
                      <p className="text-xs text-gray-600 mt-1">{item.description}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm">No recent activity</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
