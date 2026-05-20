import { useState, useEffect } from 'react';
import { auditLogsApi } from './audit-logs.api';
import { AuditLog, AuditLogFilters } from './audit-logs.types';
import { toast } from 'sonner';

export function useAuditLogs(filters?: AuditLogFilters) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 25;

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const response = await auditLogsApi.listAuditLogs(currentPage, pageSize, filters);
      setLogs(response.results || []);
      setTotalCount(response.count || 0);
    } catch (error: any) {
      toast.error(error.message || 'Failed to load audit logs');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [currentPage, JSON.stringify(filters)]);

  const exportLogs = async () => {
    try {
      const blob = await auditLogsApi.exportAuditLogs(filters);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `audit-logs-${new Date().toISOString()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Audit logs exported successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to export audit logs');
    }
  };

  return {
    logs,
    isLoading,
    currentPage,
    totalCount,
    pageSize,
    setCurrentPage,
    reload: loadLogs,
    exportLogs,
  };
}
