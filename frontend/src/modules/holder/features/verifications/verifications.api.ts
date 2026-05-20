/**
 * Verifications API Service
 * 
 * Integrated with Mobile API Documentation
 * Uses offline queue + sync pattern
 * Endpoint: POST /api/sync/
 */

import { baseClient } from '@/core/api';
import type {
  VerificationRequest,
  VerificationHistory,
  VerificationStats,
} from './verifications.types';

const API_BASE = '/api';

export const verificationsApi = {
  /**
   * Get verification requests (from local storage)
   */
  async getVerificationRequests(): Promise<VerificationRequest[]> {
    try {
      // In a real implementation, this would retrieve from local storage
      return [];
    } catch (error) {
      console.error('Failed to get verification requests:', error);
      throw error;
    }
  },

  /**
   * Get pending requests
   */
  async getPendingRequests(): Promise<VerificationRequest[]> {
    try {
      const requests = await this.getVerificationRequests();
      return requests.filter((r) => r.status === 'pending');
    } catch (error) {
      console.error('Failed to get pending requests:', error);
      throw error;
    }
  },

  /**
   * Get specific request
   */
  async getVerificationRequest(requestId: string): Promise<VerificationRequest> {
    try {
      const requests = await this.getVerificationRequests();
      const request = requests.find((r) => r.id === requestId);
      if (!request) {
        throw new Error('Verification request not found');
      }
      return request;
    } catch (error) {
      console.error('Failed to get verification request:', error);
      throw error;
    }
  },

  /**
   * Approve verification request via sync
   */
  async approveVerificationRequest(
    requestId: string,
    credentialIds: string[]
  ) {
    try {
      const offlineAction = {
        type: 'approve_verification',
        data: { requestId, credentialIds },
        timestamp: new Date().toISOString(),
      };

      await this.queueOfflineAction(offlineAction);
      return await this.syncOfflineActions();
    } catch (error) {
      console.error('Failed to approve verification request:', error);
      throw error;
    }
  },

  /**
   * Reject verification request via sync
   */
  async rejectVerificationRequest(requestId: string, reason?: string) {
    try {
      const offlineAction = {
        type: 'reject_verification',
        data: { requestId, reason },
        timestamp: new Date().toISOString(),
      };

      await this.queueOfflineAction(offlineAction);
      return await this.syncOfflineActions();
    } catch (error) {
      console.error('Failed to reject verification request:', error);
      throw error;
    }
  },

  /**
   * Get verification history
   */
  async getVerificationHistory(
    limit?: number,
    offset?: number
  ): Promise<VerificationHistory[]> {
    try {
      // In a real implementation, this would retrieve from local storage
      // with pagination support
      return [];
    } catch (error) {
      console.error('Failed to get verification history:', error);
      throw error;
    }
  },

  /**
   * Get credential verification history
   */
  async getCredentialVerificationHistory(
    credentialId: string
  ): Promise<VerificationHistory[]> {
    try {
      const history = await this.getVerificationHistory();
      return history.filter((h) => h.credential.id === credentialId);
    } catch (error) {
      console.error('Failed to get credential verification history:', error);
      throw error;
    }
  },

  /**
   * Get verifier verification history
   */
  async getVerifierVerificationHistory(
    verifierId: string
  ): Promise<VerificationHistory[]> {
    try {
      const history = await this.getVerificationHistory();
      return history.filter((h) => h.verifier.id === verifierId);
    } catch (error) {
      console.error('Failed to get verifier verification history:', error);
      throw error;
    }
  },

  /**
   * Get recent verifications
   */
  async getRecentVerifications(limit: number = 10): Promise<VerificationHistory[]> {
    try {
      const history = await this.getVerificationHistory(limit);
      return history.slice(0, limit);
    } catch (error) {
      console.error('Failed to get recent verifications:', error);
      throw error;
    }
  },

  /**
   * Get verification stats
   */
  async getVerificationStats(): Promise<VerificationStats> {
    try {
      const requests = await this.getVerificationRequests();
      const history = await this.getVerificationHistory();

      return {
        totalVerifications: history.length,
        pendingRequests: requests.filter((r) => r.status === 'pending').length,
        approvedRequests: requests.filter((r) => r.status === 'approved').length,
        rejectedRequests: requests.filter((r) => r.status === 'rejected').length,
        recentVerifications: history.slice(0, 5).length,
      };
    } catch (error) {
      console.error('Failed to get verification stats:', error);
      throw error;
    }
  },

  /**
   * Queue offline action
   */
  async queueOfflineAction(action: any) {
    // Implementation for offline queue
    console.log('Queued offline action:', action);
  },

  /**
   * Sync offline actions
   * Endpoint: POST /api/sync/
   */
  async syncOfflineActions() {
    try {
      const syncToken = 'sync_token_placeholder';
      const offlineActions: any[] = [];

      const response = await baseClient.post(`${API_BASE}/sync/`, {
        sync_token: syncToken,
        last_sync_timestamp: new Date().toISOString(),
        offline_actions: offlineActions,
      });

      return response.data;
    } catch (error) {
      console.error('Failed to sync offline actions:', error);
      throw error;
    }
  },
};
