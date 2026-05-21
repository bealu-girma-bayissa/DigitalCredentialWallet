/**
 * Holder Credential API Service
 * 
 * Service for managing holder credentials in the mobile app.
 * Includes credential listing, viewing, downloading, and verification tracking.
 */

import { credentialApi } from './credentialApi';
import { sharingApi } from '../sharing/sharingApi';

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
    const response = await credentialApi.listHolderCredentialsWithFilters({
      status: status as 'active' | 'revoked' | 'expired' | undefined,
      template_id: templateId,
      start_date: startDate,
      end_date: endDate,
    });

    if (!response) {
      return { count: 0, results: [] };
    }

    if (Array.isArray(response)) {
      return { count: response.length, results: response as HolderCredential[] };
    }

    if (Array.isArray(response.results)) {
      return response as { count: number; results: HolderCredential[] };
    }

    return { count: 0, results: [] };
  }

  /**
   * Get credential detail
   */
  async getCredential(credentialId: string): Promise<HolderCredentialDetail> {
    return await credentialApi.getHolderCredentialDetail(credentialId);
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
    return await credentialApi.downloadCredential(credentialId);
  }

  /**
   * Get verification activity for a credential
   */
  async getVerificationActivity(credentialId: string): Promise<VerificationActivity> {
    return await credentialApi.getCredentialVerificationActivity(credentialId);
  }

  /**
   * Get credential statistics
   */
  async getCredentialStats(): Promise<CredentialStats> {
    return await credentialApi.getHolderCredentialStats();
  }

  /**
   * Get verification summary for all credentials
   */
  async getVerificationSummary(): Promise<VerificationSummary> {
    return await credentialApi.getHolderVerificationSummary();
  }

  /**
   * Share credential verification link
   */
  async shareCredential(credentialId: string): Promise<{
    verification_url: string;
    qr_code: string;
  }> {
    const data = await credentialApi.getHolderCredentialDetail(credentialId);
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
    const shared = await sharingApi.getSharedCredential(token);
    return {
      id: shared.id,
      credential_uuid: shared.credential_uuid,
      status: shared.status as 'active' | 'revoked' | 'expired',
      issued_at: shared.issued_at,
      expires_at: shared.expires_at ?? undefined,
      template_name: shared.type,
      template_type: shared.type,
      issuer_name: shared.issuer?.name ?? 'Unknown Issuer',
      verification_count: 0,
      title: shared.type,
      body_text: '',
      issuer_info: {
        organization_id: '',
        organization_name: shared.issuer?.name ?? 'Unknown Issuer',
        issuer_id: undefined,
        logo_url: undefined,
        seal_url: undefined,
        brand_color: '#072e54',
      },
      field_values: shared.claims ?? {},
      verification_url: shared.share_url,
      qr_code: shared.qr_code,
    };
  }
}

export const holderCredentialApi = new HolderCredentialApi();
