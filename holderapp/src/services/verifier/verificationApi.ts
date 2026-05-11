/**
 * Verifier API Service for Mobile App
 * Handles credential verification and verification history
 */

import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';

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
      const response = await this.apiClient.get(`/credentials/share/${shareToken}/`, {
        headers: { Authorization: '' }
      });
      return response.data;
    } catch (error) {
      console.error('[VerificationApi] Error getting shared credential:', error);
      throw error;
    }
  }

  async verifySharedCredential(shareToken: string): Promise<VerificationResult> {
    try {
      const response = await this.apiClient.get(`/credentials/share/${shareToken}/verify/`, {
        headers: { Authorization: '' }
      });
      return response.data;
    } catch (error) {
      console.error('[VerificationApi] Error verifying credential:', error);
      throw error;
    }
  }

  async getSharedCredentialQR(shareToken: string): Promise<{ qr_code: string }> {
    try {
      const response = await this.apiClient.get(`/credentials/share/${shareToken}/qr/`, {
        headers: { Authorization: '' }
      });
      return response.data;
    } catch (error) {
      console.error('[VerificationApi] Error getting QR code:', error);
      throw error;
    }
  }

  async scanCredentialQR(qrData: string): Promise<ScanQRResponse> {
    try {
      const response = await this.apiClient.post(
        '/credentials/share/scan/',
        { qr_data: qrData },
        { headers: { Authorization: '' } }
      );
      return response.data;
    } catch (error) {
      console.error('[VerificationApi] Error scanning QR code:', error);
      throw error;
    }
  }

  async getVerificationHistory(page = 1): Promise<{ count: number; results: VerificationLog[] }> {
    try {
      const response = await this.apiClient.get('/verification/history/', { params: { page } });
      return response.data;
    } catch (error) {
      console.error('[VerificationApi] Error getting verification history:', error);
      throw error;
    }
  }
}

export const verificationApi = new VerificationApi();
