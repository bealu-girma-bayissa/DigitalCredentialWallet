import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Building2, 
  Users, 
  FileCheck, 
  ShieldCheck, 
  ArrowRight,
  Activity,
  Search,
  RefreshCw,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  BarChart3,
  History,
} from 'lucide-react';
import { useDashboardStats } from '@/modules/admin/features/dashboard';
import { Loader } from '@/shared/components/Loader';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/shared/utils/cn';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { data: stats, isLoading: statsLoading } = useDashboardStats();

  if (statsLoading) return (
    <div className="flex items-center justify-center py-20 min-h-[60vh] bg-gray-50">
      <div className="text-center space-y-4">
        <div className="w-14 h-14 border-t-2 border-indigo-500 rounded-full animate-spin mx-auto" />
        <p className="text-gray-500 font-semibold text-sm">Loading dashboard...</p>
      </div>
    </div>
  );

  const summaryCards = [
    { label: 'Organizations', value: stats?.issuers || 0, icon: Building2, path: '/admin/organizations', sub: 'registered entities' },
    { label: 'Credentials', value: stats?.credentials?.total || 0, active: stats?.credentials?.active || 0, icon: FileCheck, path: '/admin/organizations', sub: 'issued documents' },
    { label: 'Verifications', value: stats?.verifications?.total || 0, week: stats?.verifications?.last_week || 0, icon: Activity, path: '/admin/organizations', sub: 'verified' },
    { label: 'Users', value: stats?.users?.total || 0, active: stats?.users?.active || 0, icon: Users, path: '/admin/users', sub: 'registered users' },
  ];

  const quickActions = [
    { label: 'Organizations', desc: 'Review and manage organizations', icon: Building2, path: '/admin/organizations' },
    { label: 'Accreditations', desc: 'Manage DIDs and trust registry', icon: ShieldCheck, path: '/admin/organizations' },
    { label: 'Audit Logs', desc: 'Track system activities', icon: History, path: '/admin/audit' },
    { label: 'Reports', desc: 'View platform analytics', icon: BarChart3, path: '/admin/reports' },
  ];

  const activityItems = [
    { label: 'Active Credentials', count: stats?.credentials?.active || 0, status: 'active', icon: CheckCircle },
    { label: 'Expired Credentials', count: stats?.credentials?.expired || 0, status: 'expired', icon: Clock },
    { label: 'Revoked Credentials', count: stats?.credentials?.revoked || 0, status: 'revoked', icon: XCircle },
    { label: 'Active Users', count: stats?.users?.active || 0, status: 'active', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-12 space-y-6">
      
      {/* Header */}
      <div className="bg-white border-b border-gray-200 pt-6 pb-8 px-6 lg:px-10">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-500 mt-1">Overview of the digital identity platform</p>
            </div>
            <span className="px-2 py-1 bg-emerald-50 text-emerald-600 text-xs font-semibold rounded-lg border border-emerald-100">
              <Activity className="w-3.5 h-3.5 mr-1 inline" /> System Online
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 space-y-6">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryCards.map((item, i) => (
            <button
              key={i}
              onClick={() => navigate(item.path || '/admin')}
              className="bg-white border border-gray-100 rounded-xl p-5 text-left hover:border-gray-200 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center">
                  <item.icon size={20} />
                </div>
                <ArrowRight className="w-4 h-4 text-gray-300" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{item.value}</p>
              <p className="text-xs text-gray-500 mt-0.5 font-medium">{item.label}</p>
              <p className="text-[10px] text-gray-400 mt-1">{item.sub}</p>
              {(item.active > 0 || item.week > 0) && (
                <div className="flex gap-3 mt-2 text-[10px] font-semibold text-gray-400">
                  {item.active > 0 && <span className="text-emerald-500">{item.active} active</span>}
                  {item.week > 0 && <span className="text-indigo-500">+{item.week} this week</span>}
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Quick Actions + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Quick Actions */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-sm font-bold text-gray-800">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {quickActions.map((action, i) => (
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

          {/* Activity Summary */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-gray-800">Activity Summary</h2>
            <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
              {activityItems.map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center">
                      <item.icon size={16} />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{item.label}</span>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-semibold px-2 py-0.5 border-gray-200 text-gray-600">
                    {item.count}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}