/**
 * Dashboard API Service
 * 
 * Integrated with Mobile API Documentation
 * Endpoints: GET /users/profile/, GET /wallets/, GET /wallet/dids/
 */

import { baseClient } from '@/core/api';
import type {
  DashboardStats,
  RecentActivity,
  CredentialSummary,
  VerificationSummary,
  ExpiringCredential,
  TrustedEntity,
} from './dashboard.types';

export const dashboardApi = {
  /**
   * Get user profile
   * Endpoint: GET /users/profile/
   */
  async getUserProfile() {
    const response = await baseClient.get(`/users/profile/`);
    return response.data;
  },

  /**
   * Get wallets
   * Endpoint: GET /wallets/
   */
  async getWallets() {
    const response = await baseClient.get(`/wallets/`);
    return response.data;
  },

  /**
   * Get DIDs (Decentralized Identifiers)
   * Endpoint: GET /wallet/dids/
   */
  async getDIDs() {
    const response = await baseClient.get(`/wallet/dids/`);
    return response.data;
  },

  /**
   * Get dashboard statistics
   * Aggregates data from profile, wallets, and DIDs
   */
  async getStats(): Promise<DashboardStats> {
    try {
      const [profile, wallets, dids] = await Promise.all([
        this.getUserProfile(),
        this.getWallets(),
        this.getDIDs(),
      ]);

      return {
        totalCredentials: dids.length,
        activeCredentials: dids.filter((d: any) => d.is_primary).length,
        expiredCredentials: 0,
        revokedCredentials: 0,
        pendingVerifications: 0,
        recentVerifications: 0,
      };
    } catch (error) {
      console.error('Failed to get dashboard stats:', error);
      throw error;
    }
  },

  /**
   * Get recent activity
   */
  async getRecentActivity(limit: number = 10): Promise<RecentActivity[]> {
    try {
      const profile = await this.getUserProfile();
      return [
        {
          id: '1',
          title: 'Profile Updated',
          description: `Your profile was last updated on ${new Date(profile.created_at).toLocaleDateString()}`,
          timestamp: profile.created_at,
          type: 'credential',
        },
      ];
    } catch (error) {
      console.error('Failed to get recent activity:', error);
      return [];
    }
  },

  /**
   * Get credential summary
   */
  async getCredentialSummary(): Promise<CredentialSummary> {
    try {
      const dids = await this.getDIDs();
      return {
        total: dids.length,
        active: dids.filter((d: any) => d.is_primary).length,
        expired: 0,
        revoked: 0,
        suspended: 0,
      };
    } catch (error) {
      console.error('Failed to get credential summary:', error);
      throw error;
    }
  },

  /**
   * Get verification summary
   */
  async getVerificationSummary(): Promise<VerificationSummary> {
    return {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
    };
  },

  /**
   * Get expiring credentials
   */
  async getExpiringCredentials(
    daysAhead: number = 30
  ): Promise<ExpiringCredential[]> {
    return [];
  },

  /**
   * Get trusted verifiers
   */
  async getTrustedVerifiers(): Promise<TrustedEntity[]> {
    return [];
  },

  /**
   * Get trusted issuers
   */
  async getTrustedIssuers(): Promise<TrustedEntity[]> {
    return [];
  },

  /**
   * Get dashboard overview
   */
  async getOverview() {
    try {
      const [profile, wallets, dids] = await Promise.all([
        this.getUserProfile(),
        this.getWallets(),
        this.getDIDs(),
      ]);

      return {
        profile,
        wallets,
        dids,
      };
    } catch (error) {
      console.error('Failed to get dashboard overview:', error);
      throw error;
    }
  },
};
