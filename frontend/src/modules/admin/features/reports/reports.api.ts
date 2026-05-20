/**
 * Admin Reports API Service
 */

import { baseClient } from '@/core/api';

export interface OverviewReport {
  totalIssuers: number;
  issuerGrowth: number;
  totalCredentials: number;
  credentialGrowth: number;
  totalVerifications: number;
  verificationGrowth: number;
  activeUsers: number;
  userGrowth: number;
  platformHealth: {
    uptime: number;
    averageResponseTime: number;
    errorRate: number;
  };
}

export interface IssuerMetrics {
  pending: number;
  approved: number;
  revoked: number;
  suspended: number;
  topIssuers: Array<{
    id: string;
    name: string;
    credentials: number;
    verifications: number;
  }>;
}

export interface CredentialMetrics {
  active: number;
  revoked: number;
  expired: number;
  byType: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;
}

export interface VerificationMetrics {
  successful: number;
  failed: number;
  successRate: number;
  averageTime: string;
  byVerifier: Array<{
    id: string;
    name: string;
    verifications: number;
    successRate: number;
  }>;
}

export interface UserMetrics {
  holders: number;
  issuers: number;
  verifiers: number;
  admins: number;
  activeToday: number;
  activeThisWeek: number;
}

export interface ReportExportRequest {
  reportType: 'overview' | 'issuers' | 'credentials' | 'verifications' | 'users';
  format: 'pdf' | 'csv' | 'excel' | 'json';
  dateFrom?: string;
  dateTo?: string;
}

class AdminReportsApi {
  async getOverviewReport(dateFrom?: string, dateTo?: string): Promise<OverviewReport> {
    const params: any = {};
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    const response = await baseClient.get<OverviewReport>('/admin/reports/overview/', { params });
    return response.data;
  }

  async getIssuerMetrics(dateFrom?: string, dateTo?: string): Promise<IssuerMetrics> {
    const params: any = {};
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    const response = await baseClient.get<IssuerMetrics>('/admin/reports/issuers/', { params });
    return response.data;
  }

  async getCredentialMetrics(dateFrom?: string, dateTo?: string): Promise<CredentialMetrics> {
    const params: any = {};
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    const response = await baseClient.get<CredentialMetrics>('/admin/reports/credentials/', { params });
    return response.data;
  }

  async getVerificationMetrics(dateFrom?: string, dateTo?: string): Promise<VerificationMetrics> {
    const params: any = {};
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    const response = await baseClient.get<VerificationMetrics>('/admin/reports/verifications/', { params });
    return response.data;
  }

  async getUserMetrics(dateFrom?: string, dateTo?: string): Promise<UserMetrics> {
    const params: any = {};
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    const response = await baseClient.get<UserMetrics>('/admin/reports/users/', { params });
    return response.data;
  }

  async exportReport(request: ReportExportRequest): Promise<Blob> {
    const params: any = {
      format: request.format,
    };
    if (request.dateFrom) params.date_from = request.dateFrom;
    if (request.dateTo) params.date_to = request.dateTo;

    const response = await baseClient.get(`/admin/reports/${request.reportType}/export/`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  }

  async generatePdfReport(reportType: string, dateFrom?: string, dateTo?: string): Promise<Blob> {
    const params: any = { format: 'pdf' };
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    const response = await baseClient.get(`/admin/reports/${reportType}/export/`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  }

  async generateCsvReport(reportType: string, dateFrom?: string, dateTo?: string): Promise<Blob> {
    const params: any = { format: 'csv' };
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    const response = await baseClient.get(`/admin/reports/${reportType}/export/`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  }

  async generateExcelReport(reportType: string, dateFrom?: string, dateTo?: string): Promise<Blob> {
    const params: any = { format: 'excel' };
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    const response = await baseClient.get(`/admin/reports/${reportType}/export/`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  }
}

export const adminReportsApi = new AdminReportsApi();
