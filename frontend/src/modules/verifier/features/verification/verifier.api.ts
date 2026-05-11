/**
 * Verifier API Client
 * 
 * API methods for verifier registration, profile management,
 * verification history, and verification operations.
 */

import { apiClient } from '@/src/services/api';

export interface VerifierProfile {
  id: string;
  organization_name: string;
  verifier_type: 'employer' | 'institution' | 'auditor' | 'government' | 'other';
  purpose: string;
  contact_email: string;
  contact_phone?: string;
  total_verifications: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface VerificationHistoryItem {
  id: string;
  verified_at: string;
  verification_method: 'url' | 'qr' | 'api';
  result: 'valid' | 'revoked' | 'expired' | 'not_found' | 'invalid';
  credential_title: string;
  holder_name: string;
  issuer_name: string;
  issuer_logo_url?: string;
  issuer_info: {
    name: string;
    logo_url?: string;
  };
  credential_status: 'active' | 'revoked' | 'expired' | 'suspended';
  credential_issued_at: string;
  credential_expires_at?: string;
}

export interface VerificationHistoryDetail extends VerificationHistoryItem {
  revocation_reason?: {
    reason: string;
    revoked_at: string;
  };
}

export interface VerificationHistoryResponse {
  count: number;
  limit: number;
  offset: number;
  results: VerificationHistoryItem[];
}

export interface VerifierDashboard {
  total_verifications: number;
  verifications_by_result: Record<string, number>;
  verifications_by_method: Record<string, number>;
  recent_verifications: VerificationHistoryItem[];
  daily_statistics: Record<string, number>;
  organization_name: string;
  verifier_type: string;
}

export interface VerificationStatistics {
  total_verifications: number;
  verifications_by_result: Record<string, number>;
  verifications_by_method: Record<string, number>;
  top_issuers: Record<string, number>;
  first_verification_at?: string;
  last_verification_at?: string;
}

export interface PublicVerificationResult {
  valid: boolean;
  status: 'active' | 'revoked' | 'expired' | 'not_found';
  credential_title: string;
  holder_name: string;
  issuer_name: string;
  issuer_logo_url?: string;
  issued_at: string;
  expires_at?: string;
  revocation_reason?: string;
  register_prompt: {
    message: string;
    action: string;
    register_url: string;
  };
}

class VerifierApi {
  /**
   * Register as a verifier
   */
  async registerVerifier(data: {
    organization_name: string;
    verifier_type: string;
    purpose: string;
    contact_email: string;
    contact_phone?: string;
  }): Promise<VerifierProfile> {
    const response = await apiClient.post('/verification/verifier/register/', data);
    return response.data;
  }

  /**
   * Get verifier profile
   */
  async getProfile(): Promise<VerifierProfile> {
    const response = await apiClient.get('/verification/verifier/profile/');
    return response.data;
  }

  /**
   * Update verifier profile
   */
  async updateProfile(data: Partial<VerifierProfile>): Promise<VerifierProfile> {
    const response = await apiClient.patch('/verification/verifier/profile/update/', data);
    return response.data;
  }

  /**
   * Get verifier dashboard
   */
  async getDashboard(): Promise<VerifierDashboard> {
    const response = await apiClient.get('/verification/verifier/dashboard/');
    return response.data;
  }

  /**
   * List verification history
   */
  async listHistory(filters?: {
    result?: string;
    issuer_name?: string;
    start_date?: string;
    end_date?: string;
    verification_method?: string;
    limit?: number;
    offset?: number;
  }): Promise<VerificationHistoryResponse> {
    const params = new URLSearchParams();
    if (filters?.result) params.append('result', filters.result);
    if (filters?.issuer_name) params.append('issuer_name', filters.issuer_name);
    if (filters?.start_date) params.append('start_date', filters.start_date);
    if (filters?.end_date) params.append('end_date', filters.end_date);
    if (filters?.verification_method) params.append('verification_method', filters.verification_method);
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.offset) params.append('offset', filters.offset.toString());

    const queryString = params.toString();
    const url = `/verification/verifier/history/list/${queryString ? '?' + queryString : ''}`;
    
    const response = await apiClient.get(url);
    return response.data;
  }

  /**
   * Get verification history detail
   */
  async getHistoryDetail(historyId: string): Promise<VerificationHistoryDetail> {
    const response = await apiClient.get(
      `/verification/verifier/history/detail/?history_id=${historyId}`
    );
    return response.data;
  }

  /**
   * Search verification history
   */
  async searchHistory(query: string, limit?: number): Promise<VerificationHistoryResponse> {
    const params = new URLSearchParams();
    params.append('query', query);
    if (limit) params.append('limit', limit.toString());

    const response = await apiClient.get(
      `/verification/verifier/history/search/?${params.toString()}`
    );
    return response.data;
  }

  /**
   * Get verification statistics
   */
  async getStatistics(): Promise<VerificationStatistics> {
    const response = await apiClient.get('/verification/verifier/history/statistics/');
    return response.data;
  }

  /**
   * Verify credential (registered verifier)
   */
  async verifyCredential(verificationToken: string): Promise<any> {
    const response = await apiClient.post('/verification/credentials/verify/', {
      verification_token: verificationToken,
      verification_method: 'url'
    });
    return response.data;
  }

  /**
   * Verify credential publicly (guest verifier)
   */
  async verifyCredentialPublic(verificationToken: string): Promise<PublicVerificationResult> {
    const response = await apiClient.post('/verification/public/verify/', {
      verification_token: verificationToken
    });
    return response.data;
  }

  /**
   * Verify credential by token (GET request)
   */
  async verifyCredentialByToken(token: string): Promise<PublicVerificationResult> {
    const response = await apiClient.get(
      `/verification/public/verify-by-token/?token=${token}`
    );
    return response.data;
  }
}

export const verifierApi = new VerifierApi();
