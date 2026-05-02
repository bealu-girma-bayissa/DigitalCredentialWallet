import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, XCircle, Building2 } from 'lucide-react';
import { useOrganizations } from '@/modules/admin/features/organizations/organizations.hook';
import { Loader } from '@/shared/components/Loader';

export function AdminOrganizationsPage() {
  const navigate = useNavigate();
  const { organizations, isLoading } = useOrganizations();

  const pendingCount = organizations.filter(o => o.status === 'pending').length;
  const approvedCount = organizations.filter(o => o.status === 'approved').length;
  const rejectedCount = organizations.filter(o => o.status === 'rejected').length;

  if (isLoading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="p-6 sm:p-8 lg:p-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Organization Management</h1>
        <p className="text-slate-600 mt-2">Review and manage organization applications</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="border border-slate-200 shadow-sm bg-white">
          <CardContent className="pt-6">
            <div className="text-center">
              <Building2 className="h-8 w-8 mx-auto mb-2 text-slate-600" />
              <p className="text-3xl font-bold text-slate-900">{organizations.length}</p>
              <p className="text-sm text-slate-600">Total Organizations</p>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow border border-amber-200 shadow-sm bg-white" onClick={() => navigate('/admin/organizations/pending')}>
          <CardContent className="pt-6">
            <div className="text-center">
              <Clock className="h-8 w-8 mx-auto mb-2 text-amber-600" />
              <p className="text-3xl font-bold text-amber-600">{pendingCount}</p>
              <p className="text-sm text-slate-600">Pending Review</p>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow border border-emerald-200 shadow-sm bg-white" onClick={() => navigate('/admin/organizations/approved')}>
          <CardContent className="pt-6">
            <div className="text-center">
              <CheckCircle className="h-8 w-8 mx-auto mb-2 text-emerald-600" />
              <p className="text-3xl font-bold text-emerald-600">{approvedCount}</p>
              <p className="text-sm text-slate-600">Approved</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-sm bg-white">
          <CardContent className="pt-6">
            <div className="text-center">
              <XCircle className="h-8 w-8 mx-auto mb-2 text-rose-600" />
              <p className="text-3xl font-bold text-rose-600">{rejectedCount}</p>
              <p className="text-sm text-slate-600">Rejected</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="border border-slate-200 shadow-sm bg-white">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="text-slate-900">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              size="lg"
              className="h-24 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate('/admin/organizations/pending')}
            >
              <Clock className="h-6 w-6" />
              <div>
                <div className="font-semibold">Review Pending Applications</div>
                <div className="text-sm opacity-90">{pendingCount} waiting for review</div>
              </div>
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="h-24 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate('/admin/organizations/approved')}
            >
              <CheckCircle className="h-6 w-6" />
              <div>
                <div className="font-semibold">View Approved Organizations</div>
                <div className="text-sm opacity-90">{approvedCount} active organizations</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card className="mt-6 border border-slate-200 shadow-sm bg-white">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="text-slate-900">Recent Applications</CardTitle>
        </CardHeader>
        <CardContent>
          {organizations.length === 0 ? (
            <p className="text-center text-slate-500 py-8">No organizations yet</p>
          ) : (
            <div className="space-y-3">
              {organizations.slice(0, 5).map((org) => (
                <div key={org.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-lg hover:bg-slate-50">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-slate-400" />
                    <div>
                      <p className="font-medium text-slate-900">{org.name}</p>
                      <p className="text-sm text-slate-500">
                        {new Date(org.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      org.status === 'approved'
                        ? 'default'
                        : org.status === 'pending'
                        ? 'secondary'
                        : 'destructive'
                    }
                  >
                    {org.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
