/**
 * Admin Dashboard API Service
 */

import { baseClient } from '@/core/api';
import type {
  DashboardStats,
  IssuerApplication,
  IssuerDetail,
  CredentialOverview,
  CredentialStats,
  VerificationLog,
  VerificationStats,
  AdminUser,
  UserStats,
  PaginatedResponse
} from './dashboard.types';

class AdminDashboardApi {
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await baseClient.get<DashboardStats>('/admin/dashboard/');
    return response.data;
  }

  async getPendingIssuers(page = 1): Promise<PaginatedResponse<IssuerApplication>> {
    const response = await baseClient.get<PaginatedResponse<IssuerApplication>>('/admin/issuers/', {
      params: { status: 'pending', page }
    });
    return response.data;
  }

  async getApprovedIssuers(page = 1): Promise<PaginatedResponse<IssuerApplication>> {
    const response = await baseClient.get<PaginatedResponse<IssuerApplication>>('/admin/issuers/', {
      params: { status: 'approved', page }
    });
    return response.data;
  }

  async getRevokedIssuers(page = 1): Promise<PaginatedResponse<IssuerApplication>> {
    const response = await baseClient.get<PaginatedResponse<IssuerApplication>>('/admin/issuers/', {
      params: { status: 'revoked', page }
    });
    return response.data;
  }

  async getIssuerDetail(issuerId: string): Promise<IssuerDetail> {
    const response = await baseClient.get<IssuerDetail>(`/admin/issuers/${issuerId}/`);
    return response.data;
  }

  async approveIssuer(issuerId: string, notes: string): Promise<{ message: string }> {
    const response = await baseClient.post<{ message: string }>(`/admin/issuers/${issuerId}/approve/`, { notes });
    return response.data;
  }

  async revokeIssuer(issuerId: string, reason: string): Promise<{ message: string }> {
    const response = await baseClient.post<{ message: string }>(`/admin/issuers/${issuerId}/revoke/`, { reason });
    return response.data;
  }

  async getCredentials(
    status?: string,
    issuerId?: string,
    dateFrom?: string,
    dateTo?: string,
    page = 1
  ): Promise<PaginatedResponse<CredentialOverview>> {
    const params: any = { page };
    if (status) params.status = status;
    if (issuerId) params.issuer_id = issuerId;
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;

    const response = await baseClient.get<PaginatedResponse<CredentialOverview>>('/admin/credentials/', { params });
    return response.data;
  }

  async getCredentialStats(): Promise<CredentialStats> {
    const response = await baseClient.get<CredentialStats>('/admin/credentials/stats/');
    return response.data;
  }

  async getVerificationLogs(
    dateFrom?: string,
    dateTo?: string,
    verifierId?: string,
    page = 1
  ): Promise<PaginatedResponse<VerificationLog>> {
    const params: any = { page };
    if (dateFrom) params.date_from = dateFrom;
    if (dateTo) params.date_to = dateTo;
    if (verifierId) params.verifier_id = verifierId;

    const response = await baseClient.get<PaginatedResponse<VerificationLog>>('/admin/verifications/', { params });
    return response.data;
  }

  async getVerificationStats(): Promise<VerificationStats> {
    const response = await baseClient.get<VerificationStats>('/admin/verifications/stats/');
    return response.data;
  }

  async getUsers(
    role?: string,
    isActive?: boolean,
    page = 1
  ): Promise<PaginatedResponse<AdminUser>> {
    const params: any = { page };
    if (role) params.role = role;
    if (isActive !== undefined) params.is_active = isActive;

    const response = await baseClient.get<PaginatedResponse<AdminUser>>('/admin/users/', { params });
    return response.data;
  }

  async suspendUser(userId: string, reason: string): Promise<{ message: string }> {
    const response = await baseClient.post<{ message: string }>(`/admin/users/${userId}/suspend/`, { reason });
    return response.data;
  }

  async reactivateUser(userId: string): Promise<{ message: string }> {
    const response = await baseClient.post<{ message: string }>(`/admin/users/${userId}/reactivate/`);
    return response.data;
  }

  async getUserStats(): Promise<UserStats> {
    const response = await baseClient.get<UserStats>('/admin/users/stats/');
    return response.data;
  }
}

export const adminDashboardApi = new AdminDashboardApi();
