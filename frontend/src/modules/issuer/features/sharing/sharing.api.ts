/**
 * Issuer Credential Sharing API Service
 * Handles viewing and managing shared credentials from issuer perspective
 */

import { apiClient } from '@/services/api';

export interface SharedCredentialStats {
  total_shared: number;
  active_shared: number;
  revoked_shared: number;
  share_rate: number;
}

export interface SharedCredentialInfo {
  id: string;
  credential_uuid: string;
  type: string;
  holder_did: string;
  issued_at: string;
  expires_at: string | null;
  status: string;
  is_shareable: boolean;
  share_token?: string;
  share_url?: string;
  share_metadata?: Record<string, any>;
}

class IssuerSharingApi {
  /**
   * Get sharing statistics for the issuer's organization
   */
  async getShareStats(): Promise<SharedCredentialStats> {
    const response = await apiClient.get('/credentials/holder/sharing/stats/');
    return response.data;
  }

  /**
   * Get share link for a credential
   */
  async getShareLink(credentialId: string): Promise<{ share_token: string; share_url: string; qr_code: string }> {
    const response = await apiClient.get('/credentials/holder/sharing/link/', {
      params: { credential_id: credentialId },
    });
    return response.data;
  }

  /**
   * Enable sharing for a credential
   */
  async enableSharing(
    credentialId: string,
    metadata?: { title?: string; description?: string }
  ): Promise<{ share_token: string; share_url: string; qr_code: string }> {
    const response = await apiClient.post('/credentials/holder/sharing/enable/', {
      credential_id: credentialId,
      metadata,
    });
    return response.data;
  }

  /**
   * Disable sharing for a credential
   */
  async disableSharing(credentialId: string): Promise<{ message: string }> {
    const response = await apiClient.post('/credentials/holder/sharing/disable/', {
      credential_id: credentialId,
    });
    return response.data;
  }
}

export const issuerSharingApi = new IssuerSharingApi();
