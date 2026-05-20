/**
 * Admin Reports React Query Hooks
 */

import { useMutation, useQuery } from '@tanstack/react-query';
import { adminReportsApi, ReportExportRequest } from './reports.api';
import { toast } from 'sonner';

const REPORTS_QUERY_KEYS = {
  overview: ['admin', 'reports', 'overview'],
  issuers: ['admin', 'reports', 'issuers'],
  credentials: ['admin', 'reports', 'credentials'],
  verifications: ['admin', 'reports', 'verifications'],
  users: ['admin', 'reports', 'users'],
};

export function useOverviewReport(dateFrom?: string, dateTo?: string) {
  return useQuery({
    queryKey: [...REPORTS_QUERY_KEYS.overview, dateFrom, dateTo],
    queryFn: () => adminReportsApi.getOverviewReport(dateFrom, dateTo),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useIssuerMetrics(dateFrom?: string, dateTo?: string) {
  return useQuery({
    queryKey: [...REPORTS_QUERY_KEYS.issuers, dateFrom, dateTo],
    queryFn: () => adminReportsApi.getIssuerMetrics(dateFrom, dateTo),
    staleTime: 10 * 60 * 1000,
  });
}

export function useCredentialMetrics(dateFrom?: string, dateTo?: string) {
  return useQuery({
    queryKey: [...REPORTS_QUERY_KEYS.credentials, dateFrom, dateTo],
    queryFn: () => adminReportsApi.getCredentialMetrics(dateFrom, dateTo),
    staleTime: 10 * 60 * 1000,
  });
}

export function useVerificationMetrics(dateFrom?: string, dateTo?: string) {
  return useQuery({
    queryKey: [...REPORTS_QUERY_KEYS.verifications, dateFrom, dateTo],
    queryFn: () => adminReportsApi.getVerificationMetrics(dateFrom, dateTo),
    staleTime: 10 * 60 * 1000,
  });
}

export function useUserMetrics(dateFrom?: string, dateTo?: string) {
  return useQuery({
    queryKey: [...REPORTS_QUERY_KEYS.users, dateFrom, dateTo],
    queryFn: () => adminReportsApi.getUserMetrics(dateFrom, dateTo),
    staleTime: 10 * 60 * 1000,
  });
}

export function useExportReport() {
  return useMutation({
    mutationFn: (request: ReportExportRequest) => adminReportsApi.exportReport(request),
    onSuccess: (blob, request) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `report-${request.reportType}-${new Date().toISOString().split('T')[0]}.${request.format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Report exported successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to export report');
    },
  });
}

export function useExportPdfReport() {
  return useMutation({
    mutationFn: ({ reportType, dateFrom, dateTo }: { reportType: string; dateFrom?: string; dateTo?: string }) =>
      adminReportsApi.generatePdfReport(reportType, dateFrom, dateTo),
    onSuccess: (blob, { reportType }) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `report-${reportType}-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('PDF report exported successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to export PDF report');
    },
  });
}

export function useExportCsvReport() {
  return useMutation({
    mutationFn: ({ reportType, dateFrom, dateTo }: { reportType: string; dateFrom?: string; dateTo?: string }) =>
      adminReportsApi.generateCsvReport(reportType, dateFrom, dateTo),
    onSuccess: (blob, { reportType }) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `report-${reportType}-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('CSV report exported successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to export CSV report');
    },
  });
}

export function useExportExcelReport() {
  return useMutation({
    mutationFn: ({ reportType, dateFrom, dateTo }: { reportType: string; dateFrom?: string; dateTo?: string }) =>
      adminReportsApi.generateExcelReport(reportType, dateFrom, dateTo),
    onSuccess: (blob, { reportType }) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `report-${reportType}-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success('Excel report exported successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to export Excel report');
    },
  });
}
