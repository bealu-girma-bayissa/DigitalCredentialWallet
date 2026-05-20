/**
 * Credential Sharing API Service for Mobile
 * Handles public credential sharing, QR codes, and verification
 */

import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';

export interface ShareCredentialRequest {
  credential_id: string;
  metadata?: {
    title?: string;
    description?: string;
  };
  disclosed_claims?: string[];
}

export interface ShareCredentialResponse {
  share_token: string;
  share_url: string;
  qr_code: string;
}

export interface SharedCredentialData {
  id: string;
  credential_uuid: string;
  type: string;
  issuer: {
    name: string;
    did: string;
  };
  holder_did: string;
  issued_at: string;
  expires_at: string | null;
  status: string;
  claims: Record<string, any>;
  share_url: string;
  qr_code: string;
  metadata: Record<string, any>;
}

export interface VerificationResult {
  is_valid: boolean;
  issuer_accredited: boolean;
  not_revoked: boolean;
  signature_valid: boolean;
  not_expired: boolean;
  verification_timestamp: string;
  details: Record<string, any>;
}

export interface ScanQRRequest {
  qr_data: string;
}

export interface ScanQRResponse extends SharedCredentialData {
  verification: VerificationResult;
}

export interface ShareStats {
  total_shared: number;
  active_shared: number;
  revoked_shared: number;
  share_rate: number;
}

class SharingApi {
  private apiClient: ApiClient;

  constructor() {
    this.apiClient = new ApiClient(getApiConfig());
  }

  /**
   * Enable sharing for a credential
   */
  async enableSharing(request: ShareCredentialRequest): Promise<ShareCredentialResponse> {
    const response = await this.apiClient.post('/credentials/holder/sharing/enable/', request);
    return response;
  }

  /**
   * Disable sharing for a credential
   */
  async disableSharing(credentialId: string): Promise<{ message: string }> {
    const response = await this.apiClient.post('/credentials/holder/sharing/disable/', {
      credential_id: credentialId,
    });
    return response;
  }

  /**
   * Get share link for a credential
   */
  async getShareLink(credentialId: string): Promise<ShareCredentialResponse> {
    const response = await this.apiClient.get(`/credentials/holder/sharing/link/?credential_id=${credentialId}`);
    return response;
  }

  /**
   * Get sharing statistics
   */
  async getShareStats(): Promise<ShareStats> {
    const response = await this.apiClient.get('/credentials/holder/sharing/stats/');
    return response;
  }

  /**
   * Get a shared credential (public endpoint)
   */
  async getSharedCredential(shareToken: string): Promise<SharedCredentialData> {
    const response = await this.apiClient.get(`/credentials/share/${shareToken}/`);
    return response;
  }

  /**
   * Verify a shared credential (public endpoint)
   */
  async verifySharedCredential(shareToken: string): Promise<VerificationResult> {
    const response = await this.apiClient.get(`/credentials/share/${shareToken}/verify/`);
    return response;
  }

  /**
   * Get QR code for a shared credential (public endpoint)
   */
  async getSharedCredentialQR(shareToken: string): Promise<{ qr_code: string }> {
    const response = await this.apiClient.get(`/credentials/share/${shareToken}/qr/`);
    return response;
  }

  /**
   * Scan a credential QR code (public endpoint)
   */
  async scanCredentialQR(request: ScanQRRequest): Promise<ScanQRResponse> {
    const response = await this.apiClient.post('/credentials/share/scan/', request);
    return response;
  }
}

export const sharingApi = new SharingApi();
