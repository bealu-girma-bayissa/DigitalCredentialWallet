import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  BarChart3,
  Download,
  Filter,
  TrendingUp,
  Users,
  FileCheck,
  ShieldCheck,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  CheckCircle,
  Building2,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Loader } from '@/shared/components/Loader';
import {
  useOverviewReport,
  useIssuerMetrics,
  useCredentialMetrics,
  useVerificationMetrics,
  useUserMetrics,
  useExportReport,
} from '@/modules/admin/features/reports';

export function AdminReportsPage() {
  const [activeReport, setActiveReport] = useState('overview');
  const [dateRange, setDateRange] = useState({ start: '2024-05-01', end: '2024-05-10' });
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState('pdf');

  // API Hooks
  const { data: overviewData, isLoading: overviewLoading } = useOverviewReport(dateRange.start, dateRange.end);
  const { data: issuerData, isLoading: issuerLoading } = useIssuerMetrics(dateRange.start, dateRange.end);
  const { data: credentialData, isLoading: credentialLoading } = useCredentialMetrics(dateRange.start, dateRange.end);
  const { data: verificationData, isLoading: verificationLoading } = useVerificationMetrics(dateRange.start, dateRange.end);
  const { data: userData, isLoading: userLoading } = useUserMetrics(dateRange.start, dateRange.end);
  const exportMutation = useExportReport();

  const handleExport = async () => {
    try {
      await exportMutation.mutateAsync({
        reportType: activeReport as any,
        format: exportFormat as any,
        dateFrom: dateRange.start,
        dateTo: dateRange.end,
      });
      setExportOpen(false);
    } catch (error) {
      // Error handled by mutation
    }
  };

  const StatCard = ({ icon: Icon, label, value, growth, trend }: any) => (
    <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="p-3 bg-indigo-100 rounded-lg">
            <Icon className="w-6 h-6 text-indigo-600" />
          </div>
          <div className={`flex items-center gap-1 ${trend === 'up' ? 'text-emerald-600' : 'text-rose-600'}`}>
            {trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            <span className="text-sm font-medium">{growth}%</span>
          </div>
        </div>
        <p className="text-sm text-slate-600 mb-1">{label}</p>
        <p className="text-3xl font-bold text-slate-900">{value}</p>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
                <p className="text-sm text-slate-600">Platform performance and metrics</p>
              </div>
            </div>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={() => setExportOpen(true)}
            >
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
          </div>

          {/* Date Range Filter */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-600" />
              <Input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="h-9 w-32"
              />
              <span className="text-slate-600">to</span>
              <Input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="h-9 w-32"
              />
            </div>
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Apply Filter
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Report Navigation */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {[
            { id: 'overview', label: 'Overview', icon: TrendingUp },
            { id: 'issuers', label: 'Issuers', icon: Building2 },
            { id: 'credentials', label: 'Credentials', icon: FileCheck },
            { id: 'verifications', label: 'Verifications', icon: ShieldCheck },
            { id: 'users', label: 'Users', icon: Users },
          ].map((report) => (
            <button
              key={report.id}
              onClick={() => setActiveReport(report.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                activeReport === report.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-indigo-300'
              }`}
            >
              <report.icon className="w-4 h-4" />
              {report.label}
            </button>
          ))}
        </div>

        {/* Overview Report */}
        {activeReport === 'overview' && (
          <div className="space-y-6">
            {overviewLoading ? (
              <Loader />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatCard
                    icon={Building2}
                    label="Total Issuers"
                    value={overviewData?.totalIssuers || 0}
                    growth={overviewData?.issuerGrowth || 0}
                    trend="up"
                  />
                  <StatCard
                    icon={FileCheck}
                    label="Total Credentials"
                    value={overviewData?.totalCredentials || 0}
                    growth={overviewData?.credentialGrowth || 0}
                    trend="up"
                  />
                  <StatCard
                    icon={ShieldCheck}
                    label="Total Verifications"
                    value={overviewData?.totalVerifications || 0}
                    growth={overviewData?.verificationGrowth || 0}
                    trend="up"
                  />
                  <StatCard
                    icon={Users}
                    label="Active Users"
                    value={overviewData?.activeUsers || 0}
                    growth={overviewData?.userGrowth || 0}
                    trend="up"
                  />
                </div>

                {/* Platform Health */}
                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                    <CardTitle className="text-lg font-bold text-slate-800">Platform Health</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-slate-900">System Uptime</span>
                          <Badge className="bg-emerald-100 text-emerald-700">Excellent</Badge>
                        </div>
                        <p className="text-2xl font-bold text-emerald-600">{overviewData?.platformHealth?.uptime || 99.9}%</p>
                        <p className="text-sm text-slate-600 mt-1">Last 30 days</p>
                      </div>

                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-slate-900">Avg Response Time</span>
                          <Badge className="bg-blue-100 text-blue-700">Good</Badge>
                        </div>
                        <p className="text-2xl font-bold text-blue-600">{overviewData?.platformHealth?.averageResponseTime || 245}ms</p>
                        <p className="text-sm text-slate-600 mt-1">API endpoints</p>
                      </div>

                      <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-slate-900">Error Rate</span>
                          <Badge className="bg-indigo-100 text-indigo-700">Low</Badge>
                        </div>
                        <p className="text-2xl font-bold text-indigo-600">{overviewData?.platformHealth?.errorRate || 0.2}%</p>
                        <p className="text-sm text-slate-600 mt-1">Last 24 hours</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}

        {/* Issuers Report */}
        {activeReport === 'issuers' && (
          <div className="space-y-6">
            {issuerLoading ? (
              <Loader />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Pending Applications</p>
                      <p className="text-3xl font-bold text-amber-600">{issuerData?.pending || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Approved Issuers</p>
                      <p className="text-3xl font-bold text-emerald-600">{issuerData?.approved || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Revoked Issuers</p>
                      <p className="text-3xl font-bold text-rose-600">{issuerData?.revoked || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Suspended Issuers</p>
                      <p className="text-3xl font-bold text-slate-600">{issuerData?.suspended || 0}</p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                    <CardTitle className="text-lg font-bold text-slate-800">Top Issuers</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      {issuerData?.topIssuers && issuerData.topIssuers.length > 0 ? (
                        issuerData.topIssuers.map((issuer: any, i: number) => (
                          <div key={issuer.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                            <div className="flex-1">
                              <p className="font-medium text-slate-900">{issuer.name}</p>
                              <p className="text-sm text-slate-600 mt-1">
                                {issuer.credentials} credentials • {issuer.verifications} verifications
                              </p>
                            </div>
                            <Badge className="bg-indigo-100 text-indigo-700">#{i + 1}</Badge>
                          </div>
                        ))
                      ) : (
                        <p className="text-center text-slate-500 py-4">No issuer data available</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}

        {/* Credentials Report */}
        {activeReport === 'credentials' && (
          <div className="space-y-6">
            {credentialLoading ? (
              <Loader />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Active Credentials</p>
                      <p className="text-3xl font-bold text-emerald-600">{credentialData?.active || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Revoked Credentials</p>
                      <p className="text-3xl font-bold text-rose-600">{credentialData?.revoked || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Expired Credentials</p>
                      <p className="text-3xl font-bold text-amber-600">{credentialData?.expired || 0}</p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                    <CardTitle className="text-lg font-bold text-slate-800">Credentials by Type</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {credentialData?.byType && credentialData.byType.length > 0 ? (
                        credentialData.byType.map((type: any, i: number) => (
                          <div key={i}>
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-slate-900">{type.type}</span>
                              <span className="text-sm text-slate-600">{type.count} ({type.percentage}%)</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-2">
                              <div
                                className="bg-indigo-600 h-2 rounded-full"
                                style={{ width: `${type.percentage}%` }}
                              />
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-center text-slate-500 py-4">No credential data available</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}

        {/* Verifications Report */}
        {activeReport === 'verifications' && (
          <div className="space-y-6">
            {verificationLoading ? (
              <Loader />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Successful</p>
                      <p className="text-3xl font-bold text-emerald-600">{verificationData?.successful || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Failed</p>
                      <p className="text-3xl font-bold text-rose-600">{verificationData?.failed || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Success Rate</p>
                      <p className="text-3xl font-bold text-indigo-600">{verificationData?.successRate || 0}%</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Avg Time</p>
                      <p className="text-3xl font-bold text-slate-900">{verificationData?.averageTime || '0s'}</p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                    <CardTitle className="text-lg font-bold text-slate-800">Verifications by Verifier</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      {verificationData?.byVerifier && verificationData.byVerifier.length > 0 ? (
                        verificationData.byVerifier.map((verifier: any) => (
                          <div key={verifier.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                            <div className="flex-1">
                              <p className="font-medium text-slate-900">{verifier.name}</p>
                              <p className="text-sm text-slate-600 mt-1">{verifier.verifications} verifications</p>
                            </div>
                            <div className="text-right">
                              <Badge className="bg-emerald-100 text-emerald-700">{verifier.successRate}% success</Badge>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-center text-slate-500 py-4">No verification data available</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}

        {/* Users Report */}
        {activeReport === 'users' && (
          <div className="space-y-6">
            {userLoading ? (
              <Loader />
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Active Today</p>
                      <p className="text-3xl font-bold text-indigo-600">{userData?.activeToday || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Active This Week</p>
                      <p className="text-3xl font-bold text-emerald-600">{userData?.activeThisWeek || 0}</p>
                    </CardContent>
                  </Card>
                  <Card className="border-0 shadow-lg">
                    <CardContent className="p-6">
                      <p className="text-sm text-slate-600 mb-1">Total Users</p>
                      <p className="text-3xl font-bold text-slate-900">
                        {(userData?.holders || 0) + (userData?.issuers || 0) + (userData?.verifiers || 0) + (userData?.admins || 0)}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-0 shadow-lg">
                  <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                    <CardTitle className="text-lg font-bold text-slate-800">Users by Role</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {[
                        { role: 'Credential Holders', count: userData?.holders || 0, color: 'bg-indigo-100 text-indigo-700' },
                        { role: 'Issuers', count: userData?.issuers || 0, color: 'bg-emerald-100 text-emerald-700' },
                        { role: 'Verifiers', count: userData?.verifiers || 0, color: 'bg-amber-100 text-amber-700' },
                        { role: 'Admins', count: userData?.admins || 0, color: 'bg-rose-100 text-rose-700' },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                          <span className="font-medium text-slate-900">{item.role}</span>
                          <Badge className={item.color}>{item.count} users</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        )}
      </div>

      {/* Export Dialog */}
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="max-w-md bg-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-slate-800">Export Report</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-slate-700">Export Format</Label>
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="pdf">PDF Document</option>
                <option value="csv">CSV Spreadsheet</option>
                <option value="excel">Excel Workbook</option>
                <option value="json">JSON Data</option>
              </select>
            </div>
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-sm text-slate-600">
                Report will include data from <strong>{dateRange.start}</strong> to <strong>{dateRange.end}</strong>
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExportOpen(false)}>Cancel</Button>
            <Button
              className="bg-indigo-600 hover:bg-indigo-700"
              onClick={handleExport}
              disabled={exportMutation.isPending}
            >
              <Download className="w-4 h-4 mr-2" />
              {exportMutation.isPending ? 'Exporting...' : 'Export'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
