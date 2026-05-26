/**
 * Verifier API Service for Mobile App
 * Handles credential verification and verification history
 */

import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';
import { authService } from '../auth';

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

export interface VerificationLog {
  id: string;
  credential_id: string;
  verified_at: string;
  result: string;
}

class VerificationApi {
  private apiClient: ApiClient;

  constructor() {
    const config = getApiConfig();
    this.apiClient = new ApiClient(config);
  }

  async getSharedCredential(shareToken: string): Promise<SharedCredentialData> {
    try {
      const safeToken = sanitizeShareToken(shareToken);
      return await this.apiClient.get<SharedCredentialData>(`/credentials/share/${safeToken}/`);
    } catch (error) {
      console.error('[VerificationApi] Error getting shared credential:', error);
      throw error;
    }
  }

  async verifySharedCredential(shareToken: string): Promise<VerificationResult> {
    try {
      const safeToken = sanitizeShareToken(shareToken);
      return await this.apiClient.get<VerificationResult>(`/credentials/share/${safeToken}/verify/`);
    } catch (error) {
      console.error('[VerificationApi] Error verifying credential:', error);
      throw error;
    }
  }

  async getSharedCredentialQR(shareToken: string): Promise<{ qr_code: string }> {
    try {
      const safeToken = sanitizeShareToken(shareToken);
      return await this.apiClient.get<{ qr_code: string }>(`/credentials/share/${safeToken}/qr/`);
    } catch (error) {
      console.error('[VerificationApi] Error getting QR code:', error);
      throw error;
    }
  }

  async scanCredentialQR(qrData: string): Promise<ScanQRResponse> {
    try {
      return await this.apiClient.post<ScanQRResponse>(
        '/credentials/share/scan/',
        { qr_data: qrData }
      );
    } catch (error) {
      console.error('[VerificationApi] Error scanning QR code:', error);
      throw error;
    }
  }

  async getVerificationHistory(page = 1): Promise<{ count: number; results: VerificationLog[] }> {
    try {
      const token = await authService.getToken();
      if (!token) {
        return { count: 0, results: [] };
      }

      return await this.apiClient.get<{ count: number; results: VerificationLog[] }>(
        `/verification/verifier/history/list/?page=${page}`,
        token
      );
    } catch (error) {
      console.error('[VerificationApi] Error getting verification history:', error);
      throw error;
    }
  }
}

export const verificationApi = new VerificationApi();
