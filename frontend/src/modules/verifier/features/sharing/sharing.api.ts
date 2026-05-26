/**
 * Verifier Credential Sharing API Service
 * Handles viewing and verifying shared credentials from verifier perspective
 */

import { baseClient } from '@/core/api';

const SHARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{32,128}$/;

function sanitizeShareToken(shareToken: string): string {
  const normalized = shareToken.trim();
  if (!SHARE_TOKEN_PATTERN.test(normalized)) {
    throw new Error('Invalid share token format.');
  }
  return encodeURIComponent(normalized);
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

class VerifierSharingApi {
  /**
   * Get a shared credential (public endpoint)
   */
  async getSharedCredential(shareToken: string): Promise<SharedCredentialData> {
    const safeToken = sanitizeShareToken(shareToken);
    const response = await baseClient.get(`/credentials/share/${safeToken}/`, {
      headers: { Authorization: '' }, // Public endpoint
    });
    return response.data;
  }

  /**
   * Verify a shared credential (public endpoint)
   */
  async verifySharedCredential(shareToken: string): Promise<VerificationResult> {
    const safeToken = sanitizeShareToken(shareToken);
    const response = await baseClient.get(`/credentials/share/${safeToken}/verify/`, {
      headers: { Authorization: '' }, // Public endpoint
    });
    return response.data;
  }

  /**
   * Get QR code for a shared credential (public endpoint)
   */
  async getSharedCredentialQR(shareToken: string): Promise<{ qr_code: string }> {
    const safeToken = sanitizeShareToken(shareToken);
    const response = await baseClient.get(`/credentials/share/${safeToken}/qr/`, {
      headers: { Authorization: '' }, // Public endpoint
    });
    return response.data;
  }

  /**
   * Scan a credential QR code (public endpoint)
   */
  async scanCredentialQR(request: ScanQRRequest): Promise<ScanQRResponse> {
    const response = await baseClient.post('/credentials/share/scan/', request, {
      headers: { Authorization: '' }, // Public endpoint
    });
    return response.data;
  }
}

export const verifierSharingApi = new VerifierSharingApi();
