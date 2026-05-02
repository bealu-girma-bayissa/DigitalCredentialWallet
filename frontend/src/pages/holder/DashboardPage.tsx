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
        <div className="text-slate-500 text-center">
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
          <h1 className="text-4xl font-bold text-slate-900">Welcome Back</h1>
          <p className="text-slate-600 mt-2">
            Manage your digital credentials and shares in one place.
          </p>
        </div>
        <Button 
          className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-6 px-6 shadow-lg hover:shadow-xl transition-all"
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
               <Card key={i} className="bg-white">
                 <CardContent className="pt-6">
                   <Skeleton className="h-8 w-1/2 mb-2" />
                   <Skeleton className="h-4 w-3/4" />
                 </CardContent>
               </Card>
             ))}
           </>
         ) : (
           <>
             <Card className="border-2 border-indigo-100 bg-white hover:shadow-lg transition-all">
               <CardContent className="pt-6">
                 <div className="flex items-center justify-between">
                   <div>
                     <p className="text-sm text-indigo-600 font-semibold uppercase tracking-wide">Total Credentials</p>
                     <p className="text-3xl font-bold text-slate-900 mt-2">{credentials.length}</p>
                   </div>
                   <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg">
                     <Wallet className="text-white" size={32} />
                   </div>
                 </div>
               </CardContent>
             </Card>

             <Card className="border-2 border-emerald-100 bg-white hover:shadow-lg transition-all">
               <CardContent className="pt-6">
                 <div className="flex items-center justify-between">
                   <div>
                     <p className="text-sm text-emerald-600 font-semibold uppercase tracking-wide">Active</p>
                     <p className="text-3xl font-bold text-slate-900 mt-2">{credentials.filter(c => c.status === 'active').length}</p>
                   </div>
                   <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg">
                     <CheckCircle className="text-white" size={32} />
                   </div>
                 </div>
               </CardContent>
             </Card>

             <Card className="border-2 border-amber-100 bg-white hover:shadow-lg transition-all">
               <CardContent className="pt-6">
                 <div className="flex items-center justify-between">
                   <div>
                     <p className="text-sm text-amber-600 font-semibold uppercase tracking-wide">Expiring Soon</p>
                     <p className="text-3xl font-bold text-slate-900 mt-2">
                       {credentials.filter(c => {
                         const expiryDate = new Date(c.expires_at || c.expiry_date || '');
                         const daysUntilExpiry = (expiryDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24);
                         return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
                       }).length}
                     </p>
                   </div>
                   <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg">
                     <AlertCircle className="text-white" size={32} />
                   </div>
                 </div>
               </CardContent>
             </Card>

             <Card className="border-2 border-indigo-100 bg-white hover:shadow-lg transition-all">
               <CardContent className="pt-6">
                 <div className="flex items-center justify-between">
                   <div>
                     <p className="text-sm text-indigo-600 font-semibold uppercase tracking-wide">Active Shares</p>
                     <p className="text-3xl font-bold text-slate-900 mt-2">{activeShares.length}</p>
                   </div>
                   <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg">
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
          <Card className="border-2 border-indigo-100 shadow-lg bg-white">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-transparent pb-6">
              <CardTitle className="text-lg flex items-center gap-2 text-slate-900">
                <Zap className="w-5 h-5 text-indigo-600" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300"
                onClick={() => navigate('/holder/credentials')}
              >
                <FileText className="w-4 h-4 text-indigo-600" />
                <div className="text-left">
                  <p className="font-semibold text-sm text-slate-900">View Credentials</p>
                  <p className="text-xs text-slate-600">Manage all documents</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300"
                onClick={() => navigate('/holder/shares')}
              >
                <Share2 className="w-4 h-4 text-indigo-600" />
                <div className="text-left">
                  <p className="font-semibold text-sm text-slate-900">Share Credential</p>
                  <p className="text-xs text-slate-600">Create new share</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300"
                onClick={() => navigate('/holder/request-credential')}
              >
                <Plus className="w-4 h-4 text-indigo-600" />
                <div className="text-left">
                  <p className="font-semibold text-sm text-slate-900">Request Credential</p>
                  <p className="text-xs text-slate-600">Add new document</p>
                </div>
              </Button>
              <Button
                variant="outline"
                className="justify-start gap-2 h-auto py-3 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300"
                onClick={() => navigate('/holder/settings')}
              >
                <Shield className="w-4 h-4 text-indigo-600" />
                <div className="text-left">
                  <p className="font-semibold text-sm text-slate-900">Settings</p>
                  <p className="text-xs text-slate-600">Manage account</p>
                </div>
              </Button>
            </CardContent>
          </Card>

          {/* Recent Credentials */}
          <Card className="border-2 border-indigo-100 bg-white">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-transparent pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2 text-slate-900">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  Recent Credentials
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/holder/credentials')}
                  className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 gap-1"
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
                    className="p-4 border-2 border-slate-200 rounded-xl hover:border-indigo-300 hover:bg-indigo-50 transition-all cursor-pointer"
                    onClick={() =>
                      navigate(`/holder/credentials/${credential.credential_id || credential.id}`)
                    }
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <p className="font-semibold text-slate-900">{credential.type}</p>
                        <p className="text-sm text-slate-600 mt-1">
                          {credential.organization?.name || credential.issuer?.name || 'Unknown Issuer'}
                        </p>
                      </div>
                      <Badge
                        className={
                          credential.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : credential.status === 'expired'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-100 text-slate-800'
                        }
                      >
                        {credential.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">
                      Issued: {credential.issued_at ? new Date(credential.issued_at).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <FileText className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                  <p>No credentials yet</p>
                  <Button
                    size="sm"
                    className="mt-3 bg-indigo-600 hover:bg-indigo-700"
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
                  <Lock className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold">Your Data is Secure</h3>
                </div>
                <p className="text-sm text-slate-300">
                  All credentials are encrypted and stored securely. You control who sees your data.
                </p>
              </div>
              <div className="pt-4 border-t border-slate-700 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>End-to-end encryption</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Revoke access anytime</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Full audit trail</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="border-2 border-indigo-100 bg-white">
            <CardHeader className="bg-gradient-to-r from-indigo-50 to-transparent pb-4">
              <CardTitle className="text-lg flex items-center gap-2 text-slate-900">
                <Activity className="w-5 h-5 text-indigo-600" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activityLoading ? (
                <div className="text-center py-8 text-slate-500">
                  <div className="animate-spin mb-2">⏳</div>
                  <p className="text-sm">Loading activity...</p>
                </div>
              ) : activity && activity.length > 0 ? (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {activity.map((item: any, index: number) => (
                    <div
                      key={index}
                      className="pb-3 border-b border-slate-200 last:border-b-0"
                    >
                      <p className="font-medium text-sm text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-600 mt-1">{item.description}</p>
                      <p className="text-xs text-slate-400 mt-2">
                        {new Date(item.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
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
