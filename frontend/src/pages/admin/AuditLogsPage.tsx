import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  RefreshCw,
  Download,
  Filter,
  Calendar
} from 'lucide-react';
import { useAuditLogs } from '@/modules/admin/features/audit-logs/audit-logs.hook';
import { Loader } from '@/shared/components/Loader';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export function AdminAuditLogsPage() {
  const [actionFilter, setActionFilter] = useState<string | undefined>(undefined);
  const [resourceFilter, setResourceFilter] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  
  const { logs, isLoading, reload, exportLogs } = useAuditLogs({
    action_type: actionFilter,
    target_table: resourceFilter,
  });

  const handleExport = async () => {
    try {
      await exportLogs();
    } catch (error) {
      // Error already handled in hook
    }
  };

  const filteredLogs = logs.filter(log => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      log.action_type?.toLowerCase().includes(query) ||
      log.actor_email?.toLowerCase().includes(query) ||
      log.target_table?.toLowerCase().includes(query)
    );
  });

  const actionTypes = [
    { value: undefined, label: 'All Actions' },
    { value: 'create', label: 'Create' },
    { value: 'update', label: 'Update' },
    { value: 'delete', label: 'Delete' },
    { value: 'login', label: 'Login' },
    { value: 'logout', label: 'Logout' },
    { value: 'approve', label: 'Approve' },
    { value: 'reject', label: 'Reject' },
  ];

  const resourceTypes = [
    { value: undefined, label: 'All Resources' },
    { value: 'user', label: 'User' },
    { value: 'organization', label: 'Organization' },
    { value: 'credential', label: 'Credential' },
    { value: 'verification', label: 'Verification' },
  ];

  const getActionBadge = (action: string) => {
    if (!action) {
      return <Badge variant="outline">Unknown</Badge>;
    }

    const variants: Record<string, any> = {
      create: 'default',
      update: 'secondary',
      delete: 'destructive',
      login: 'default',
      logout: 'secondary',
      approve: 'default',
      reject: 'destructive',
    };

    return (
      <Badge variant={variants[action.toLowerCase()] || 'outline'}>
        {action}
      </Badge>
    );
  };

  if (isLoading) {
    return <Loader fullScreen />;
  }

  return (
    <div className="p-6 sm:p-8 lg:p-10">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Audit Logs</h1>
          <p className="text-slate-600 mt-1 sm:mt-2 text-sm sm:text-base">Track all system activities and changes</p>
        </div>
        <Button onClick={handleExport} variant="outline" className="w-full sm:w-auto border-slate-300 text-slate-700 hover:bg-slate-50">
          <Download className="h-4 w-4 mr-2" />
          Export Logs
        </Button>
      </div>

      {/* Search and Filters */}
      <Card className="mb-6 border border-slate-200 shadow-sm bg-white">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-slate-900">
            <Filter size={20} />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                placeholder="Search by action, user, or resource..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
              />
              <Button variant="outline" onClick={reload} className="w-full sm:w-auto">
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 min-w-[200px]">
                <Select
                  value={actionFilter || ''}
                  onValueChange={(value) => setActionFilter(value || undefined)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by action" />
                  </SelectTrigger>
                  <SelectContent>
                    {actionTypes.map((type) => (
                      <SelectItem key={type.label} value={type.value || 'all'}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1 min-w-[200px]">
                <Select
                  value={resourceFilter || ''}
                  onValueChange={(value) => setResourceFilter(value || undefined)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by resource" />
                  </SelectTrigger>
                  <SelectContent>
                    {resourceTypes.map((type) => (
                      <SelectItem key={type.label} value={type.value || 'all'}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <Card className="border border-slate-200 shadow-sm bg-white">
          <CardContent className="pt-4 sm:pt-6">
            <div className="text-center">
              <p className="text-xl sm:text-2xl font-bold text-slate-900">{logs.length}</p>
              <p className="text-xs sm:text-sm text-slate-600">Total Logs</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border border-indigo-200 shadow-sm bg-white">
          <CardContent className="pt-4 sm:pt-6">
            <div className="text-center">
              <p className="text-xl sm:text-2xl font-bold text-indigo-600">
                {logs.filter(l => l.action_type?.toLowerCase().includes('create')).length}
              </p>
              <p className="text-xs sm:text-sm text-slate-600">Create Actions</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border border-amber-200 shadow-sm bg-white">
          <CardContent className="pt-4 sm:pt-6">
            <div className="text-center">
              <p className="text-xl sm:text-2xl font-bold text-amber-600">
                {logs.filter(l => l.action_type?.toLowerCase().includes('update')).length}
              </p>
              <p className="text-xs sm:text-sm text-slate-600">Update Actions</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border border-rose-200 shadow-sm bg-white">
          <CardContent className="pt-4 sm:pt-6">
            <div className="text-center">
              <p className="text-xl sm:text-2xl font-bold text-rose-600">
                {logs.filter(l => l.action_type?.toLowerCase().includes('delete')).length}
              </p>
              <p className="text-xs sm:text-sm text-slate-600">Delete Actions</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Audit Logs Table */}
      <Card className="border border-slate-200 shadow-sm bg-white">
        <CardHeader className="border-b border-slate-100 bg-slate-50">
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-slate-900">
            <FileText size={20} />
            Audit Logs ({filteredLogs.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredLogs.length === 0 ? (
            <div className="text-center py-8 sm:py-12 text-slate-500">
              <FileText className="h-10 sm:h-12 w-10 sm:w-12 mx-auto mb-4 text-slate-300" />
              <p>No audit logs found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase">Timestamp</th>
                    <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase hidden md:table-cell">User</th>
                    <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase hidden lg:table-cell">Action</th>
                    <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase hidden xl:table-cell">Resource</th>
                    <th className="px-2 sm:px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase hidden lg:table-cell">IP Address</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="px-2 sm:px-4 py-4 text-sm text-slate-900">
                        <div className="flex items-center gap-2">
                          <Calendar size={14} className="text-slate-400 flex-shrink-0" />
                          <span className="text-xs">{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-4 text-sm text-slate-900 hidden md:table-cell">
                        {log.actor_email || log.actor || '-'}
                      </td>
                      <td className="px-2 sm:px-4 py-4 hidden lg:table-cell">
                        {getActionBadge(log.action_type)}
                      </td>
                      <td className="px-2 sm:px-4 py-4 text-sm text-slate-900 hidden xl:table-cell">
                        <div>
                          <p className="font-medium">{log.target_table || '-'}</p>
                          {log.target_id && (
                            <p className="text-xs text-slate-500 truncate max-w-[150px]">
                              {log.target_id}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-4 text-sm text-slate-500 hidden lg:table-cell">
                        {log.ip_address || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
