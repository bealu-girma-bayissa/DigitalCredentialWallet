/**
 * Admin Management API Client
 * 
 * API methods for admin operations: issuer approval, organization management,
 * user management, and system monitoring.
 */

import { apiClient } from '@/src/services/api';

export interface PendingIssuer {
  id: string;
  organization_name: string;
  contact_email: string;
  contact_phone?: string;
  purpose: string;
  created_at: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface IssuerApprovalRequest {
  issuer_id: string;
  approved: boolean;
  rejection_reason?: string;
}

export interface AdminDashboardStats {
  total_issuers: number;
  total_holders: number;
  total_verifiers: number;
  total_credentials: number;
  pending_approvals: number;
  active_organizations: number;
  total_verifications: number;
  system_health: {
    api_status: 'healthy' | 'degraded' | 'down';
    database_status: 'healthy' | 'degraded' | 'down';
    cache_status: 'healthy' | 'degraded' | 'down';
  };
}

export interface OrganizationDetail {
  id: string;
  name: string;
  organization_type: string;
  status: 'active' | 'suspended' | 'pending';
  created_at: string;
  issuer_count: number;
  credential_count: number;
  verification_count: number;
}

export interface UserDetail {
  id: string;
  email: string;
  role: 'admin' | 'issuer' | 'holder' | 'verifier';
  status: 'active' | 'suspended' | 'pending';
  created_at: string;
  last_login?: string;
}

class AdminApi {
  /**
   * Get admin dashboard statistics
   */
  async getDashboardStats(): Promise<AdminDashboardStats> {
    const response = await apiClient.get('/admin/dashboard/stats/');
    return response.data;
  }

  /**
   * Get pending issuer approvals
   */
  async getPendingApprovals(): Promise<PendingIssuer[]> {
    const response = await apiClient.get('/admin/pending-approvals/');
    return response.data;
  }

  /**
   * Approve or reject issuer
   */
  async approveIssuer(data: IssuerApprovalRequest): Promise<any> {
    const response = await apiClient.post('/admin/approve-issuer/', data);
    return response.data;
  }

  /**
   * List all organizations
   */
  async listOrganizations(filters?: {
    status?: string;
    type?: string;
    search?: string;
  }): Promise<OrganizationDetail[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.type) params.append('type', filters.type);
    if (filters?.search) params.append('search', filters.search);

    const queryString = params.toString();
    const url = `/admin/organizations/${queryString ? '?' + queryString : ''}`;
    
    const response = await apiClient.get(url);
    return response.data;
  }

  /**
   * Get organization detail
   */
  async getOrganizationDetail(organizationId: string): Promise<OrganizationDetail> {
    const response = await apiClient.get(`/admin/organizations/${organizationId}/`);
    return response.data;
  }

  /**
   * Suspend organization
   */
  async suspendOrganization(organizationId: string, reason: string): Promise<any> {
    const response = await apiClient.post(`/admin/organizations/${organizationId}/suspend/`, {
      reason
    });
    return response.data;
  }

  /**
   * List all users
   */
  async listUsers(filters?: {
    role?: string;
    status?: string;
    search?: string;
  }): Promise<UserDetail[]> {
    const params = new URLSearchParams();
    if (filters?.role) params.append('role', filters.role);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);

    const queryString = params.toString();
    const url = `/admin/users/${queryString ? '?' + queryString : ''}`;
    
    const response = await apiClient.get(url);
    return response.data;
  }

  /**
   * Get user detail
   */
  async getUserDetail(userId: string): Promise<UserDetail> {
    const response = await apiClient.get(`/admin/users/${userId}/`);
    return response.data;
  }

  /**
   * Suspend user
   */
  async suspendUser(userId: string, reason: string): Promise<any> {
    const response = await apiClient.post(`/admin/users/${userId}/suspend/`, {
      reason
    });
    return response.data;
  }

  /**
   * Get system logs
   */
  async getSystemLogs(filters?: {
    level?: string;
    service?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<any[]> {
    const params = new URLSearchParams();
    if (filters?.level) params.append('level', filters.level);
    if (filters?.service) params.append('service', filters.service);
    if (filters?.start_date) params.append('start_date', filters.start_date);
    if (filters?.end_date) params.append('end_date', filters.end_date);

    const queryString = params.toString();
    const url = `/admin/logs/${queryString ? '?' + queryString : ''}`;
    
    const response = await apiClient.get(url);
    return response.data;
  }
}

export const adminApi = new AdminApi();
