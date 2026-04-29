import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  BarChart3, 
  Download,
  TrendingUp,
  Users,
  Building2,
  FileCheck
} from 'lucide-react';
import { toast } from 'sonner';

export function AdminReportsPage() {
  const handleGenerateReport = (reportType: string) => {
    toast.info(`Generating ${reportType} report...`);
  };

  return (
    <div className="p-6 sm:p-8 lg:p-10">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-slate-600 mt-1 sm:mt-2 text-sm sm:text-base">Generate and view system reports</p>
        </div>
        <Button className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700">
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Report Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <Card className="hover:shadow-md transition-shadow cursor-pointer border border-slate-200 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg text-slate-900">
              <Users className="text-indigo-600 flex-shrink-0" size={24} />
              User Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 mb-4">
              View user registration trends, active users, and role distribution
            </p>
            <Button variant="outline" size="sm" className="w-full border-slate-300 text-slate-700 hover:bg-slate-50" onClick={() => handleGenerateReport('User')}>
              Generate Report
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer border border-slate-200 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg text-slate-900">
              <Building2 className="text-emerald-600 flex-shrink-0" size={24} />
              Organization Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 mb-4">
              Track organization approvals, rejections, and activity
            </p>
            <Button variant="outline" size="sm" className="w-full border-slate-300 text-slate-700 hover:bg-slate-50" onClick={() => handleGenerateReport('Organization')}>
              Generate Report
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer border border-slate-200 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg text-slate-900">
              <FileCheck className="text-violet-600 flex-shrink-0" size={24} />
              Credential Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 mb-4">
              Analyze credential issuance and verification statistics
            </p>
            <Button variant="outline" size="sm" className="w-full border-slate-300 text-slate-700 hover:bg-slate-50" onClick={() => handleGenerateReport('Credential')}>
              Generate Report
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer border border-slate-200 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg text-slate-900">
              <TrendingUp className="text-amber-600 flex-shrink-0" size={24} />
              Activity Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 mb-4">
              Monitor system activity, audit logs, and usage patterns
            </p>
            <Button variant="outline" size="sm" className="w-full border-slate-300 text-slate-700 hover:bg-slate-50" onClick={() => handleGenerateReport('Activity')}>
              Generate Report
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer border border-slate-200 bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg text-slate-900">
              <BarChart3 className="text-rose-600 flex-shrink-0" size={24} />
              Performance Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 mb-4">
              Review system performance metrics and response times
            </p>
            <Button variant="outline" size="sm" className="w-full border-slate-300 text-slate-700 hover:bg-slate-50" onClick={() => handleGenerateReport('Performance')}>
              Generate Report
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Reports */}
      <Card className="border border-slate-200 shadow-sm bg-white">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="text-lg sm:text-xl text-slate-900">Recent Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 sm:py-12 text-slate-500">
            <BarChart3 className="h-10 sm:h-12 w-10 sm:w-12 mx-auto mb-4 text-slate-300" />
            <p>No reports generated yet</p>
            <p className="text-sm mt-2">Generate your first report to see it here</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
