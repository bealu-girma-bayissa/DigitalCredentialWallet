import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  BarChart3,
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  ShieldCheck,
  Download,
  Calendar,
  Filter,
} from 'lucide-react';
import {
  useVerificationAnalyticsSummary,
  useVerificationAnalyticsTrends,
  useExportAnalytics,
} from '@/modules/verifier/features/analytics/analytics.hook';
import { AnalyticsFilters } from '@/modules/verifier/features/analytics/analytics.types';
import { Loader } from '@/shared/components/Loader';
import { toast } from 'sonner';

export function VerifierAnalyticsPage() {
  const today = new Date().toISOString().split('T')[0];
  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  
  const [filters, setFilters] = useState<AnalyticsFilters>({
    dateFrom: thirtyDaysAgo,
    dateTo: today,
  });
  const [exportFormat, setExportFormat] = useState<'pdf' | 'csv'>('pdf');

  const { data: summary, isLoading: summaryLoading } = useVerificationAnalyticsSummary(filters);
  const { data: trends, isLoading: trendsLoading } = useVerificationAnalyticsTrends(filters);
  const exportMutation = useExportAnalytics();

  const handleExport = async () => {
    try { await exportMutation.mutateAsync({ filters, format: exportFormat }); } catch {}
  };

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
                <h1 className="text-2xl font-bold text-slate-900">Verification Analytics</h1>
                <p className="text-sm text-slate-600">Insights and trends for credential verifications</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as 'pdf' | 'csv')}
                className="h-9 px-3 border border-slate-300 rounded-lg text-sm"
              >
                <option value="pdf">PDF</option>
                <option value="csv">CSV</option>
              </select>
              <Button onClick={handleExport} disabled={exportMutation.isPending} className="bg-indigo-600 hover:bg-indigo-700">
                <Download className="w-4 h-4 mr-2" />
                {exportMutation.isPending ? 'Exporting...' : 'Export'}
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-600" />
              <Input
                type="date"
                value={filters.dateFrom || ''}
                onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                className="h-9 w-36"
              />
              <span className="text-slate-600">to</span>
              <Input
                type="date"
                value={filters.dateTo || ''}
                onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                className="h-9 w-36"
              />
            </div>
            <Button variant="outline" size="sm"><Filter className="w-4 h-4 mr-2" />Apply</Button>
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {summaryLoading ? <Loader /> : summary && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-emerald-50/50">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-emerald-100 rounded-lg">
                      <CheckCircle className="w-6 h-6 text-emerald-600" />
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-700 border-0">{summary.successRate}%</Badge>
                  </div>
                  <p className="text-sm text-slate-600 mb-1">Success Rate</p>
                  <p className="text-3xl font-bold text-slate-800">{summary.totalVerifications}</p>
                  <p className="text-xs text-slate-500 mt-1">total verifications</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-emerald-50/50">
                <CardContent className="p-6">
                  <div className="p-3 bg-emerald-100 rounded-lg mb-4 w-fit">
                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                  </div>
                  <p className="text-sm text-slate-600 mb-1">Successful</p>
                  <p className="text-3xl font-bold text-emerald-600">{summary.successfulVerifications}</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-rose-50/50">
                <CardContent className="p-6">
                  <div className="p-3 bg-rose-100 rounded-lg mb-4 w-fit">
                    <XCircle className="w-6 h-6 text-rose-600" />
                  </div>
                  <p className="text-sm text-slate-600 mb-1">Failed</p>
                  <p className="text-3xl font-bold text-rose-600">{summary.failedVerifications}</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg bg-gradient-to-br from-white to-indigo-50/50">
                <CardContent className="p-6">
                  <div className="p-3 bg-indigo-100 rounded-lg mb-4 w-fit">
                    <Clock className="w-6 h-6 text-indigo-600" />
                  </div>
                  <p className="text-sm text-slate-600 mb-1">Avg Processing</p>
                  <p className="text-3xl font-bold text-indigo-600">{summary.averageProcessingTime}</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Credential Types */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <TrendingUp className="w-5 h-5 text-indigo-600" />
                    Top Credential Types
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {summary.topCredentialTypes?.length > 0 ? (
                    <div className="space-y-4">
                      {summary.topCredentialTypes.map((type, i) => (
                        <div key={i}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-slate-900">{type.type}</span>
                            <span className="text-sm text-slate-600">{type.count} ({type.percentage}%)</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2">
                            <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${type.percentage}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-slate-500 py-4">No data available</p>
                  )}
                </CardContent>
              </Card>

              {/* Top Verifiers */}
              <Card className="border-0 shadow-lg">
                <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Users className="w-5 h-5 text-indigo-600" />
                    Top Verifiers
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {summary.topVerifiers?.length > 0 ? (
                    <div className="space-y-3">
                      {summary.topVerifiers.map((verifier) => (
                        <div key={verifier.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div>
                            <p className="font-medium text-slate-800">{verifier.name}</p>
                            <p className="text-sm text-slate-500">{verifier.verifications} verifications</p>
                          </div>
                          <Badge className="bg-emerald-100 text-emerald-700">{verifier.successRate}%</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-slate-500 py-4">No data available</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Trends Section */}
            <Card className="border-0 shadow-lg">
              <CardHeader className="border-b bg-gradient-to-r from-slate-50 to-white">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="w-5 h-5 text-indigo-600" />
                  Verification Trends
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {trendsLoading ? <Loader /> : trends && trends.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 border-b">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Date</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-slate-600 uppercase">Total</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-emerald-600 uppercase">Successful</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-rose-600 uppercase">Failed</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {trends.map((trend, i) => (
                          <tr key={i} className="hover:bg-slate-50">
                            <td className="px-4 py-3 text-sm font-medium text-slate-900">
                              {new Date(trend.date).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-3 text-right text-sm text-slate-700">{trend.total}</td>
                            <td className="px-4 py-3 text-right text-sm text-emerald-600">{trend.successful}</td>
                            <td className="px-4 py-3 text-right text-sm text-rose-600">{trend.failed}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-center text-slate-500 py-4">No trend data available for the selected period</p>
                )}
              </CardContent>
            </Card>

            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="border-0 shadow-sm bg-white">
                <CardContent className="p-4 flex items-center gap-4">
                  <Users className="w-8 h-8 text-indigo-500" />
                  <div>
                    <p className="text-sm text-slate-600">Unique Holders</p>
                    <p className="text-xl font-bold text-slate-800">{summary.uniqueHolders || 0}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm bg-white">
                <CardContent className="p-4 flex items-center gap-4">
                  <ShieldCheck className="w-8 h-8 text-emerald-500" />
                  <div>
                    <p className="text-sm text-slate-600">Unique Verifiers</p>
                    <p className="text-xl font-bold text-slate-800">{summary.uniqueVerifiers || 0}</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm bg-white">
                <CardContent className="p-4 flex items-center gap-4">
                  <BarChart3 className="w-8 h-8 text-amber-500" />
                  <div>
                    <p className="text-sm text-slate-600">Avg Processing Time</p>
                    <p className="text-xl font-bold text-slate-800">{summary.averageProcessingTime}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}