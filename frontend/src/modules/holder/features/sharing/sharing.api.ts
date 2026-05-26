/**
 * Credential Sharing API Service
 * Handles public credential sharing, QR codes, and verification
 */

import { apiClient } from '@/services/api';

const SHARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{32,128}$/;

function sanitizeShareToken(shareToken: string): string {
  const normalized = shareToken.trim();
  if (!SHARE_TOKEN_PATTERN.test(normalized)) {
    throw new Error('Invalid share token format.');
  }
  return encodeURIComponent(normalized);
}

export interface ShareCredentialRequest {
  credential_id: string;
  metadata?: {
    title?: string;
    description?: string;
  };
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
  /**
   * Enable sharing for a credential
   */
  async enableSharing(request: ShareCredentialRequest): Promise<ShareCredentialResponse> {
    const response = await apiClient.post('/credentials/holder/sharing/enable/', request);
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

  /**
   * Get share link for a credential
   */
  async getShareLink(credentialId: string): Promise<ShareCredentialResponse> {
    const response = await apiClient.get('/credentials/holder/sharing/link/', {
      params: { credential_id: credentialId },
    });
    return response.data;
  }

  /**
   * Get sharing statistics
   */
  async getShareStats(): Promise<ShareStats> {
    const response = await apiClient.get('/credentials/holder/sharing/stats/');
    return response.data;
  }

  /**
   * Get a shared credential (public endpoint)
   */
  async getSharedCredential(shareToken: string): Promise<SharedCredentialData> {
    const safeToken = sanitizeShareToken(shareToken);
    const response = await apiClient.get(`/credentials/share/${safeToken}/`, {
      headers: { Authorization: '' }, // Public endpoint
    });
    return response.data;
  }

  /**
   * Verify a shared credential (public endpoint)
   */
  async verifySharedCredential(shareToken: string): Promise<VerificationResult> {
    const safeToken = sanitizeShareToken(shareToken);
    const response = await apiClient.get(`/credentials/share/${safeToken}/verify/`, {
      headers: { Authorization: '' }, // Public endpoint
    });
    return response.data;
  }

  /**
   * Get QR code for a shared credential (public endpoint)
   */
  async getSharedCredentialQR(shareToken: string): Promise<{ qr_code: string }> {
    const safeToken = sanitizeShareToken(shareToken);
    const response = await apiClient.get(`/credentials/share/${safeToken}/qr/`, {
      headers: { Authorization: '' }, // Public endpoint
    });
    return response.data;
  }

  /**
   * Scan a credential QR code (public endpoint)
   */
  async scanCredentialQR(request: ScanQRRequest): Promise<ScanQRResponse> {
    const response = await apiClient.post('/credentials/share/scan/', request, {
      headers: { Authorization: '' }, // Public endpoint
    });
    return response.data;
  }
}

export const sharingApi = new SharingApi();
