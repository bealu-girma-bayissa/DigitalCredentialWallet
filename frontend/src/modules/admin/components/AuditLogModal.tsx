import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader } from '@/shared/components/Loader';
import { auditLogsApi } from '@/modules/admin/features/audit-logs/audit-logs.api';
import { AuditLogFilters } from '@/modules/admin/features/audit-logs/audit-logs.types';
import { toast } from 'sonner';
import {
  History,
  Search,
  Filter,
  Download,
  Eye,
  User,
  FileText,
  Building2,
  Shield,
  Clock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface AuditLogModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  filters?: AuditLogFilters & { user_id?: string; credential_id?: string; organization_id?: string };
}

interface AuditEntry {
  id: string;
  action_type: string;
  target_table: string;
  target_id: string;
  actor: string;
  actor_id: string;
  details: Record<string, any>;
  timestamp: string;
  ip_address?: string;
}

export function AuditLogModal({ open, onOpenChange, title = 'Audit Logs', filters: initialFilters }: AuditLogModalProps) {
  const [logs, setLogs] = useState<AuditEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionFilter, setActionFilter] = useState('');
  const [tableFilter, setTableFilter] = useState('');
  
  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const filters: AuditLogFilters = {};
      if (actionFilter) filters.action_type = actionFilter;
      if (tableFilter) filters.target_table = tableFilter;

      let data: any;
      if (initialFilters?.user_id) {
        data = await auditLogsApi.getUserAuditLogs(initialFilters.user_id, page, 10, filters);
      } else if (initialFilters?.credential_id) {
        data = await auditLogsApi.getCredentialAuditLogs(initialFilters.credential_id, page, 10, filters);
      } else if (initialFilters?.organization_id) {
        data = await auditLogsApi.getOrganizationAuditLogs(initialFilters.organization_id, page, 10, filters);
      } else {
        data = await auditLogsApi.listAuditLogs(page, 10, filters);
      }

      const results = data?.results || data || [];
      setLogs(Array.isArray(results) ? results : []);
      setTotalPages(data?.total_pages || Math.ceil((data?.count || 0) / 10) || 1);
    } catch (error: any) {
      toast.error('Failed to load audit logs');
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (open) loadLogs();
  }, [open, page]);

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'login': case 'logout':
        return <User className="h-4 w-4" />;
      case 'credential_issued': case 'credential_revoked':
        return <FileText className="h-4 w-4" />;
      case 'organization_approved': case 'organization_rejected':
        return <Building2 className="h-4 w-4" />;
      case 'user_suspended': case 'user_reactivated':
        return <Shield className="h-4 w-4" />;
      default:
        return <History className="h-4 w-4" />;
    }
  };

  const getActionColor = (actionType: string) => {
    if (actionType.includes('login') || actionType.includes('created')) return 'bg-blue-100 text-blue-700';
    if (actionType.includes('issued') || actionType.includes('approved') || actionType.includes('activated'))
      return 'bg-emerald-100 text-emerald-700';
    if (actionType.includes('revoked') || actionType.includes('rejected') || actionType.includes('suspended'))
      return 'bg-red-100 text-red-700';
    if (actionType.includes('updated') || actionType.includes('changed'))
      return 'bg-amber-100 text-amber-700';
    return 'bg-slate-100 text-slate-700';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <History className="w-5 h-5 text-indigo-600" />
            {title}
            {initialFilters?.user_id && <Badge variant="outline" className="ml-2">Filtered by User</Badge>}
            {initialFilters?.credential_id && <Badge variant="outline" className="ml-2">Filtered by Credential</Badge>}
            {initialFilters?.organization_id && <Badge variant="outline" className="ml-2">Filtered by Organization</Badge>}
          </DialogTitle>
        </DialogHeader>

        {/* Filters */}
        <div className="flex items-center gap-4 py-2 border-b">
          <div className="flex-1 flex gap-2">
            <div className="space-y-1 flex-1">
              <Label className="text-xs text-slate-500">Action Type</Label>
              <select
                value={actionFilter}
                onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
                className="w-full h-9 px-3 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="">All Actions</option>
                <option value="login">Login</option>
                <option value="logout">Logout</option>
                <option value="credential_issued">Credential Issued</option>
                <option value="credential_revoked">Credential Revoked</option>
                <option value="organization_approved">Org Approved</option>
                <option value="organization_rejected">Org Rejected</option>
                <option value="user_suspended">User Suspended</option>
                <option value="user_reactivated">User Reactivated</option>
              </select>
            </div>
            <div className="space-y-1 flex-1">
              <Label className="text-xs text-slate-500">Target Table</Label>
              <select
                value={tableFilter}
                onChange={(e) => { setTableFilter(e.target.value); setPage(1); }}
                className="w-full h-9 px-3 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="">All Targets</option>
                <option value="credentials">Credentials</option>
                <option value="organizations">Organizations</option>
                <option value="users">Users</option>
                <option value="verifications">Verifications</option>
              </select>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={loadLogs} className="mt-5">
            <Filter className="w-3 h-3 mr-1" />
            Apply
          </Button>
        </div>

        {/* Logs List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-2">
          {isLoading ? (
            <Loader />
          ) : logs.length === 0 ? (
            <div className="text-center py-12">
              <History className="h-12 w-12 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500 font-medium">No audit logs found</p>
              <p className="text-sm text-slate-400 mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-indigo-200 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`p-2 rounded-lg mt-0.5 ${getActionColor(log.action_type)}`}>
                      {getActionIcon(log.action_type)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={getActionColor(log.action_type)}>
                          {log.action_type.replace(/_/g, ' ')}
                        </Badge>
                        <span className="text-xs text-slate-500">
                          on {log.target_table || 'system'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 mt-1">
                        <span className="font-medium">Actor:</span> {log.actor || log.actor_id || 'System'}
                      </p>
                      {log.details && Object.keys(log.details).length > 0 && (
                        <div className="mt-2 text-xs text-slate-500 bg-white rounded p-2 border border-slate-100">
                          <pre className="whitespace-pre-wrap">{JSON.stringify(log.details, null, 2)}</pre>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-xs text-slate-500 whitespace-nowrap shrink-0">
                    <div className="flex items-center gap-1 justify-end">
                      <Clock className="h-3 w-3" />
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : '-'}
                    </div>
                    {log.ip_address && <div className="mt-1">IP: {log.ip_address}</div>}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-sm text-slate-600">
              Page {page} of {totalPages}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
              >
                Next<ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}