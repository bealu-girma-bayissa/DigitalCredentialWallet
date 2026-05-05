import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, Users, FileCheck, Activity, TrendingUp, Clock, UserCheck, Settings, FileText, ArrowRight, ShieldCheck, Sparkles, ChevronRight, AlertCircle, Zap, Award, Layers, BarChart3 } from 'lucide-react';
import { useDashboard } from '@/modules/admin/features/dashboard/dashboard.hook';
import { Loader } from '@/shared/components/Loader';
import { useNavigate } from 'react-router-dom';

export function AdminDashboardPage() {
  const { stats, isLoading, error } = useDashboard();
  const navigate = useNavigate();

  if (isLoading) return <Loader />;
  
  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="text-red-500 font-semibold mb-4">Error: {error}</div>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-[1400px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        
        {/* Welcome Header with Gradient */}
        <div className="relative overflow-hidden rounded-2xl bg-white border-2 border-slate-200 p-8 shadow-xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-100/50 rounded-full -ml-24 -mb-24 blur-2xl" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span className="text-indigo-600 text-sm font-medium">Welcome back</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
              System Overview
            </h1>
            <p className="text-slate-600 text-sm md:text-base max-w-2xl">
              Monitor and manage the Ethiopia Digital Credential Platform
            </p>
          </div>
        </div>

        {/* Stats Grid - Modern Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Organizations */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-indigo-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-indigo-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Building2 className="w-6 h-6 text-indigo-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Organizations</p>
                <p className="text-3xl font-bold text-slate-800">{stats?.totalOrganizations || 0}</p>
                <p className="text-xs text-slate-500">Registered entities</p>
              </div>
            </CardContent>
          </Card>

          {/* Total Users */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-emerald-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-emerald-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-6 h-6 text-emerald-600" />
                </div>
                <Badge className="bg-emerald-100 text-emerald-700 border-0">Active</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Total Users</p>
                <p className="text-3xl font-bold text-slate-800">{stats?.totalUsers || 0}</p>
                <p className="text-xs text-slate-500">{stats?.activeUsers || 0} currently active</p>
              </div>
            </CardContent>
          </Card>

          {/* Credential Issuers */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-violet-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-violet-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <FileCheck className="w-6 h-6 text-violet-600" />
                </div>
                <AlertCircle className="w-5 h-5 text-violet-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Credential Issuers</p>
                <p className="text-3xl font-bold text-slate-800">{stats?.totalIssuers || 0}</p>
                <p className="text-xs text-slate-500">Authorized to issue</p>
              </div>
            </CardContent>
          </Card>

          {/* Verifiers */}
          <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group cursor-pointer bg-gradient-to-br from-white to-amber-50/50">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardContent className="p-6 relative z-10">
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-amber-100 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <ShieldCheck className="w-6 h-6 text-amber-600" />
                </div>
                <Badge className="bg-amber-100 text-amber-700 border-0">{stats?.totalVerifiers || 0}</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-slate-600">Verifiers</p>
                <p className="text-3xl font-bold text-slate-800">{stats?.totalVerifiers || 0}</p>
                <p className="text-xs text-slate-500">Credential verifiers</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column - Quick Actions & Management */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Quick Actions - Modern Grid */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-indigo-600" />
                    Quick Actions
                  </CardTitle>
                  <Badge variant="outline" className="text-xs">4 shortcuts</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { 
                      icon: Building2, 
                      label: 'Review Organizations', 
                      desc: 'Approve pending requests',
                      color: 'indigo',
                      path: '/admin/organizations'
                    },
                    { 
                      icon: Users, 
                      label: 'Manage Users', 
                      desc: 'View and edit accounts',
                      color: 'emerald',
                      path: '/admin/users'
                    },
                    { 
                      icon: FileText, 
                      label: 'Audit Logs', 
                      desc: 'Track activities',
                      color: 'violet',
                      path: '/admin/audit'
                    },
                    { 
                      icon: BarChart3, 
                      label: 'Reports', 
                      desc: 'View analytics',
                      color: 'amber',
                      path: '/admin/reports'
                    }
                  ].map((action, i) => (
                    <button
                      key={i}
                      onClick={() => navigate(action.path)}
                      className="group relative p-4 rounded-xl border-2 hover:border-indigo-300 bg-white hover:bg-indigo-50/50 transition-all duration-200 text-left hover:shadow-md border-slate-200"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2.5 bg-indigo-100 rounded-lg group-hover:scale-110 transition-transform">
                          <action.icon className="w-5 h-5 text-indigo-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 text-sm mb-0.5">{action.label}</p>
                          <p className="text-xs text-slate-600">{action.desc}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all flex-shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* User Roles Distribution */}
            <Card className="border-0 shadow-lg !bg-white">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    <Users className="w-5 h-5 text-indigo-600" />
                    User Roles Distribution
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6 !bg-white">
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
                      <div key={item.role}>
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{item.icon}</span>
                            <span className="font-semibold text-slate-800 text-sm">{item.role}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium text-slate-600">{item.count} users</span>
                            <Badge variant="outline" className="text-xs">{percentage}%</Badge>
                          </div>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`${item.color} h-2.5 rounded-full transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Info & Stats */}
          <div className="space-y-6">
            
            {/* Quick Stats */}
            <Card className="border-0 shadow-lg bg-white">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <CardTitle className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4 bg-white">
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
                  <p className="text-xs text-violet-700 mt-1">All registered</p>
                </div>
              </CardContent>
            </Card>

            {/* Security Badge */}
            <Card className="border-0 shadow-lg bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -ml-12 -mb-12" />
              <CardContent className="p-6 relative z-10">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2.5 bg-white/20 rounded-lg backdrop-blur-sm">
                    <ShieldCheck className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg mb-1">Secure Platform</h3>
                    <p className="text-sm text-indigo-100">Enterprise-grade security</p>
                  </div>
                </div>
                <div className="space-y-2.5 pt-4 border-t border-white/20">
                  {['Digital signatures', 'Blockchain verified', 'Audit trail'].map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-white/90">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Performance Badge */}
            <Card className="border-0 shadow-lg bg-gradient-to-br from-emerald-500 to-emerald-600 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <Award className="w-8 h-8 text-white/90" />
                  <Badge className="bg-white/20 text-white border-0 backdrop-blur-sm">Platform</Badge>
                </div>
                <p className="text-3xl font-bold mb-1">{stats?.totalOrganizations || 0}</p>
                <p className="text-sm text-emerald-100">Organizations registered</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Activity */}
        {stats?.recentActivity && stats.recentActivity.length > 0 && (
          <Card className="border-0 shadow-lg !bg-white">
            <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-600" />
                  Recent Activity
                </CardTitle>
                <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700">
                  View all
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6 !bg-white">
              <div className="space-y-4">
                {stats.recentActivity.slice(0, 5).map((activity: any, i: number) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors !bg-white border border-slate-100">
                    <div className="p-2 rounded-lg flex-shrink-0 bg-indigo-100">
                      <Activity className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 mb-1">{activity.action_type}</p>
                      <p className="text-xs text-slate-500">{activity.actor_email}</p>
                    </div>
                    <span className="text-xs text-slate-400 font-medium flex-shrink-0">
                      {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
