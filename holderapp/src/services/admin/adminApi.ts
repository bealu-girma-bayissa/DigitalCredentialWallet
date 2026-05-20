/**
 * Admin API Service for Mobile App
 * Handles admin operations for platform management
 */

import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';

export interface DashboardStats {
  issuers: number;
  credentials: {
    total: number;
    active: number;
    revoked: number;
    expired: number;
  };
  verifications: {
    total: number;
    last_week: number;
  };
  users: {
    total: number;
    holders: number;
    issuers: number;
    verifiers: number;
    admins: number;
    active: number;
  };
  timestamp: string;
}

export interface IssuerApplication {
  id: string;
  name: string;
  organization_type: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

class AdminApi {
  private apiClient: ApiClient;

  constructor() {
    const config = getApiConfig();
    this.apiClient = new ApiClient(config);
  }

  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await this.apiClient.get('/admin/dashboard/');
      return response.data;
    } catch (error) {
      console.error('[AdminApi] Error getting dashboard stats:', error);
      throw error;
    }
  }

  async getPendingIssuers(page = 1): Promise<{ count: number; results: IssuerApplication[] }> {
    try {
      const response = await this.apiClient.get('/admin/issuers/', {
        params: { status: 'pending', page }
      });
      return response.data;
    } catch (error) {
      console.error('[AdminApi] Error getting pending issuers:', error);
      throw error;
    }
  }

  async approveIssuer(issuerId: string, notes: string): Promise<{ message: string }> {
    try {
      const response = await this.apiClient.post(`/admin/issuers/${issuerId}/approve/`, { notes });
      return response.data;
    } catch (error) {
      console.error('[AdminApi] Error approving issuer:', error);
      throw error;
    }
  }

  async revokeIssuer(issuerId: string, reason: string): Promise<{ message: string }> {
    try {
      const response = await this.apiClient.post(`/admin/issuers/${issuerId}/revoke/`, { reason });
      return response.data;
    } catch (error) {
      console.error('[AdminApi] Error revoking issuer:', error);
      throw error;
    }
  }

  async getUsers(role?: string, page = 1): Promise<{ count: number; results: AdminUser[] }> {
    try {
      const params: any = { page };
      if (role) params.role = role;

      const response = await this.apiClient.get('/admin/users/', { params });
      return response.data;
    } catch (error) {
      console.error('[AdminApi] Error getting users:', error);
      throw error;
    }
  }

  async suspendUser(userId: string, reason: string): Promise<{ message: string }> {
    try {
      const response = await this.apiClient.post(`/admin/users/${userId}/suspend/`, { reason });
      return response.data;
    } catch (error) {
      console.error('[AdminApi] Error suspending user:', error);
      throw error;
    }
  }

  async reactivateUser(userId: string): Promise<{ message: string }> {
    try {
      const response = await this.apiClient.post(`/admin/users/${userId}/reactivate/`);
      return response.data;
    } catch (error) {
      console.error('[AdminApi] Error reactivating user:', error);
      throw error;
    }
  }
}

export const adminApi = new AdminApi();
