import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/providers/AuthProvider';
import { useDashboard } from '@/modules/issuer/features/dashboard/dashboard.hook';
import { useIssuerProfile, useSignatories } from '@/modules/issuer/features/profile';
import { NotificationCenter } from '@/modules/issuer/features/notifications/components/NotificationCenter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader } from '@/shared/components/Loader';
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
  Fingerprint,
  ShieldCheck,
  History,
  Globe,
  Lock,
  Settings,
} from 'lucide-react';
import { cn } from '@/shared/utils/cn';

export function IssuerDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { stats, isLoading, error } = useDashboard(user?.organization_id ? String(user.organization_id) : undefined);
  const { data: profile } = useIssuerProfile();
  const { data: signatories } = useSignatories();
  const [isAddSignatoryOpen, setIsAddSignatoryOpen] = useState(false);
  const [greeting, setGreeting] = useState('Welcome back');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good morning');
    else if (hour < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  if (isLoading) return (
    <div className="flex items-center justify-center py-32 min-h-[70vh] bg-gray-50">
      <div className="text-center space-y-6">
        <div className="w-20 h-20 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
        <p className="text-gray-500 font-semibold text-sm">Loading dashboard...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
       <div className="max-w-md w-full bg-white border border-gray-100 rounded-2xl p-8 text-center space-y-6 shadow-lg">
          <div className="h-20 w-20 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto text-rose-500">
            <AlertCircle size={40} />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-gray-900">Unable to Load Dashboard</h2>
            <p className="text-gray-400 text-sm">{error}</p>
          </div>
          <Button 
            onClick={() => window.location.reload()}
            className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold"
          >
            Try Again
          </Button>
       </div>
    </div>
  );

  if (!stats) return null;

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      
      {/* Header Area */}
      <div className="bg-white border-b border-gray-200 pt-8 pb-10 px-6 lg:px-10">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-semibold rounded-full border border-indigo-100">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1 inline" /> Authorized Issuer
                </span>
                <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-semibold rounded-full border border-emerald-100">
                  System Online
                </span>
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
                  {greeting}, {user?.organization?.name || 'Issuer'}
                </h1>
                <p className="text-gray-500 mt-1">Manage your credentials, templates, and requests</p>
              </div>
              <div className="flex gap-3 pt-2">
                <Button 
                  onClick={() => navigate('/issuer/issue')}
                  className="h-11 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-md"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Issue New Credential
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate('/issuer/requests')}
                  className="h-11 px-6 rounded-xl border-gray-200 bg-white text-gray-700 font-semibold"
                >
                  <Clock className="w-4 h-4 mr-2" />
                  Pending Requests: {stats.pendingRequests || 0}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-8 pt-8">
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Issued', value: stats.totalCredentials || 0, icon: FileText },
            { label: 'Active', value: stats.activeCredentials || 0, icon: CheckCircle },
            { label: 'Revoked', value: stats.revokedCredentials || 0, icon: XCircle },
            { label: 'Pending Requests', value: stats.pendingRequests || 0, icon: Clock },
          ].map((item, idx) => (
            <div key={idx} className="bg-white border border-gray-100 rounded-xl p-5 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center">
                  <item.icon size={20} />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{item.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{item.label}</p>
            </div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left: Operations */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Quick Actions */}
            <div>
              <h2 className="text-sm font-bold text-gray-800 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'Issue Credentials', desc: 'Create and issue new credentials', icon: Plus, path: '/issuer/issue' },
                  { label: 'View Requests', desc: `${stats.pendingRequests || 0} requests pending`, icon: Clock, path: '/issuer/requests' },
                  { label: 'Credentials List', desc: 'View all issued credentials', icon: FileText, path: '/issuer/credentials' },
                  { label: 'Templates', desc: 'Manage credential templates', icon: Layers, path: '/issuer/templates' },
                ].map((action, i) => (
                  <button
                    key={i}
                    onClick={() => navigate(action.path)}
                    className="bg-white border border-gray-100 rounded-xl p-5 text-left hover:border-gray-200 hover:shadow-sm transition-all"
                  >
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center mb-3">
                      <action.icon size={20} />
                    </div>
                    <p className="text-sm font-semibold text-gray-900">{action.label}</p>
                    <p className="text-xs text-gray-400 mt-1">{action.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div>
              <h2 className="text-sm font-bold text-gray-800 mb-4">Recent Activity</h2>
              <div className="bg-white border border-gray-100 rounded-xl p-5">
                {stats.recentActivity && stats.recentActivity.length > 0 ? (
                  stats.recentActivity.slice(0, 5).map((activity: any, i: number) => (
                    <div key={i} className="flex items-start gap-3 py-3 border-b border-gray-50 last:border-b-0">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                        {activity.type === 'issued' && <CheckCircle size={16} className="text-emerald-500" />}
                        {activity.type === 'revoked' && <XCircle size={16} className="text-red-500" />}
                        {activity.type === 'request_approved' && <FileCheck size={16} className="text-indigo-500" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{activity.timestamp}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-400 text-center py-6">No recent activity</p>
                )}
              </div>
            </div>
          </div>

          {/* Right: Profile & Info */}
          <div className="space-y-6">
            
            {/* Notifications */}
            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
              <NotificationCenter />
            </div>

            {/* Organization Info */}
            <Card className="bg-white border border-gray-100 rounded-xl">
              <CardHeader className="p-5 border-b border-gray-100">
                <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-indigo-500" />
                  Organization
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-500">
                    <Globe size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{user?.organization?.name || 'Your Organization'}</p>
                    <Badge className="bg-gray-50 text-gray-500 border-0 text-[10px] font-semibold px-2 py-0.5">{user?.role || 'Issuer'}</Badge>
                  </div>
                </div>
                <div className="space-y-2 pt-2 border-t border-gray-50">
                  {[
                    { label: 'Status', value: 'Active', icon: ShieldCheck },
                    { label: 'Signatories', value: signatories?.length || 0, icon: Users },
                  ].map((info, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">{info.label}</span>
                      <span className="font-semibold text-gray-900">{info.value}</span>
                    </div>
                  ))}
                </div>
                <Button 
                  onClick={() => navigate('/issuer/settings')}
                  variant="outline"
                  className="w-full h-10 rounded-lg border-gray-200 text-gray-600 font-medium text-sm"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <AddSignatoryDialog open={isAddSignatoryOpen} onOpenChange={setIsAddSignatoryOpen} />
    </div>
  );
}