import { useState, useEffect } from 'react';
import { reportsApi } from './reports.api';
import { ReportData, ReportFilters } from './reports.types';
import { toast } from 'sonner';

export function useReports(filters?: ReportFilters) {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReportData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await reportsApi.getReportData(filters);
      setReportData(data);
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to load report data';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadReportData();
  }, [filters?.startDate, filters?.endDate, filters?.credentialType, filters?.status]);

  const exportReport = async () => {
    try {
      const blob = await reportsApi.exportReport(filters);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `issuer-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success('Report exported successfully');
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to export report';
      toast.error(errorMessage);
      throw error;
    }
  };

  return {
    reportData,
    isLoading,
    error,
    reload: loadReportData,
    exportReport,
  };
}
