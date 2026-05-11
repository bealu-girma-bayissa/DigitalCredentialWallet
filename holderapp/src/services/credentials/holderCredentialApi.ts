/**
 * Holder Credential API Service
 * 
 * Service for managing holder credentials in the mobile app.
 * Includes credential listing, viewing, downloading, and verification tracking.
 */

import { baseClient } from '@/core/api';

export interface HolderCredential {
  id: string;
  credential_uuid: string;
  status: 'active' | 'revoked' | 'expired';
  issued_at: string;
  expires_at?: string;
  template_name: string;
  template_type: string;
  issuer_name: string;
  issuer_logo_url?: string;
  verification_count: number;
}

export interface HolderCredentialDetail extends HolderCredential {
  title: string;
  body_text: string;
  issuer_info: {
    organization_id: string;
    organization_name: string;
    issuer_id?: string;
    logo_url?: string;
    seal_url?: string;
    brand_color?: string;
  };
  field_values: Record<string, any>;
  verification_url?: string;
  pdf_url?: string;
  qr_code?: string;
}

export interface CredentialStats {
  total_credentials: number;
  active: number;
  revoked: number;
  expired: number;
  by_issuer: Record<string, number>;
  by_template: Record<string, number>;
}

export interface VerificationActivity {
  credential_id: string;
  total_verifications: number;
  last_verified_at?: string;
  verifications_by_method: Record<string, number>;
  verifications_by_status: Record<string, number>;
  daily_statistics: Record<string, number>;
}

export interface VerificationSummary {
  total_verifications: number;
  verifications_by_method: Record<string, number>;
  credentials_count: number;
}

class HolderCredentialApi {
  /**
   * List all credentials for the authenticated holder
   */
  async listCredentials(
    status?: string,
    templateId?: string,
    startDate?: string,
    endDate?: string
  ): Promise<{ count: number; results: HolderCredential[] }> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (templateId) params.append('template_id', templateId);
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);

    const response = await baseClient.get<{ count: number; results: HolderCredential[] }>(
      `/credentials/holder/credentials/?${params.toString()}`
    );
    return response.data;
  }

  /**
   * Get credential detail
   */
  async getCredential(credentialId: string): Promise<HolderCredentialDetail> {
    const response = await baseClient.get<HolderCredentialDetail>(
      `/credentials/holder/credentials/${credentialId}/`
    );
    return response.data;
  }

  /**
   * Download credential as PDF
   */
  async downloadCredential(credentialId: string): Promise<{
    credential_id: string;
    credential_uuid: string;
    pdf_url: string;
    template_name: string;
    issued_at: string;
    expires_at?: string;
    download_url: string;
  }> {
    const response = await baseClient.get(
      `/credentials/holder/credentials/${credentialId}/download/`
    );
    return response.data;
  }

  /**
   * Get verification activity for a credential
   */
  async getVerificationActivity(credentialId: string): Promise<VerificationActivity> {
    const response = await baseClient.get<VerificationActivity>(
      `/credentials/holder/credentials/${credentialId}/verification-activity/`
    );
    return response.data;
  }

  /**
   * Get credential statistics
   */
  async getCredentialStats(): Promise<CredentialStats> {
    const response = await baseClient.get<CredentialStats>(
      '/credentials/holder/credentials/stats/'
    );
    return response.data;
  }

  /**
   * Get verification summary for all credentials
   */
  async getVerificationSummary(): Promise<VerificationSummary> {
    const response = await baseClient.get<VerificationSummary>(
      '/credentials/holder/credentials/verification-summary/'
    );
    return response.data;
  }

  /**
   * Share credential verification link
   */
  async shareCredential(credentialId: string): Promise<{
    verification_url: string;
    qr_code: string;
  }> {
    const response = await baseClient.get(
      `/credentials/holder/credentials/${credentialId}/`
    );
    const data = response.data;
    return {
      verification_url: data.verification_url,
      qr_code: data.qr_code,
    };
  }

  /**
   * Copy verification link to clipboard
   */
  async copyVerificationLink(credentialId: string): Promise<string> {
    const credential = await this.getCredential(credentialId);
    return credential.verification_url || '';
  }

  /**
   * Get credential by verification token (for public verification)
   */
  async getCredentialByVerificationToken(token: string): Promise<HolderCredentialDetail> {
    const response = await baseClient.get<HolderCredentialDetail>(
      `/credentials/holder/credentials/by-token/${token}/`
    );
    return response.data;
  }
}

export const holderCredentialApi = new HolderCredentialApi();
