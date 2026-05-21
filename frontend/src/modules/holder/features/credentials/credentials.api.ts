/**
 * Holder Credentials API Client
 * 
 * API methods for holder credential management, verification tracking,
 * and credential statistics.
 */

import { apiClient } from '@/services/api';

export interface HolderCredentialStats {
  total_credentials: number;
  active: number;
  revoked: number;
  expired: number;
  by_issuer: Record<string, number>;
  by_template: Record<string, number>;
}

export interface CredentialVerificationActivity {
  credential_id: string;
  total_verifications: number;
  last_verified_at: string | null;
  verifications_by_method: Record<string, number>;
  verifications_by_status: Record<string, number>;
  daily_statistics: Record<string, number>;
}

export interface VerificationSummary {
  total_verifications: number;
  verifications_by_method: Record<string, number>;
  credentials_count: number;
}

export interface CredentialDownload {
  credential_id: string;
  credential_uuid: string;
  pdf_url: string;
  template_name: string;
  issued_at: string;
  expires_at: string | null;
  download_url: string;
}

export interface HolderCredentialDetail {
  [key: string]: any;
  id: string;
  credential_id?: string;
  type?: string;
  credential_type?: string;
  claims?: Record<string, unknown>;
  organization?: { name?: string };
  issuer?: { name?: string };
  credential_uuid: string;
  status: string;
  issued_at: string;
  expires_at: string | null;
  template_name: string;
  template_type: string;
  title: string;
  body_text: string;
  issuer_info: {
    organization_id: string;
    organization_name: string;
    issuer_id: string | null;
    logo_url: string | null;
    seal_url: string | null;
    brand_color: string;
  };
  field_values: Record<string, any>;
  verification_url: string | null;
  verification_count: number;
  pdf_url: string | null;
  qr_code: string | null;
}

export interface HolderCredentialListItem {
  [key: string]: any;
  id: string;
  credential_id?: string;
  type?: string;
  organization?: { name?: string };
  issuer?: { name?: string };
  credential_uuid: string;
  status: string;
  issued_at: string;
  expires_at: string | null;
  template_name: string;
  template_type: string;
  issuer_name: string;
  issuer_logo_url: string | null;
  verification_count: number;
}

export interface HolderCredentialListResponse {
  count: number;
  results: HolderCredentialListItem[];
}

export interface OpenIdCredentialIssuerMetadata {
  credential_issuer: string;
  credential_endpoint?: string;
  token_endpoint?: string;
  jwks_uri?: string;
  [key: string]: any;
}

export interface OpenIdConfiguration {
  issuer: string;
  authorization_endpoint?: string;
  token_endpoint?: string;
  jwks_uri?: string;
  [key: string]: any;
}

class HolderCredentialsApi {
  /**
   * Get holder's credential statistics
   */
  async getCredentialStats(): Promise<HolderCredentialStats> {
    const response = await apiClient.get('/holder/my-credentials/stats/');
    return response.data;
  }

  /**
   * Get verification activity for a specific credential
   */
  async getCredentialVerificationActivity(credentialId: string): Promise<CredentialVerificationActivity> {
    const response = await apiClient.get(
      `/holder/my-credentials/${credentialId}/verification-activity/`
    );
    return response.data;
  }

  /**
   * Get verification summary for all holder's credentials
   */
  async getVerificationSummary(): Promise<VerificationSummary> {
    const response = await apiClient.get('/holder/my-credentials/verification-summary/');
    return response.data;
  }

  /**
   * Download credential as PDF
   */
  async downloadCredential(credentialId: string): Promise<CredentialDownload> {
    const response = await apiClient.get(
      `/holder/my-credentials/${credentialId}/download/`
    );
    return response.data;
  }

  /**
   * List holder's credentials with optional filters
   */
  async listCredentials(filters?: {
    status?: 'active' | 'revoked' | 'expired';
    template_id?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<HolderCredentialListResponse> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.template_id) params.append('template_id', filters.template_id);
    if (filters?.start_date) params.append('start_date', filters.start_date);
    if (filters?.end_date) params.append('end_date', filters.end_date);

    const queryString = params.toString();
    const url = `/holder/my-credentials/${queryString ? '?' + queryString : ''}`;
    
    const response = await apiClient.get(url);
    const data = response.data;
    if (data && Array.isArray(data.results)) {
      data.results = data.results.map((item: any) => ({
        ...item,
        credential_id: item.id,
        type: item.template_name || item.template_type || 'Credential',
        option: item.template_type !== 'Unknown' ? item.template_type : undefined,
      }));
    }
    return data;
  }

  /**
   * Get detailed information about a specific credential
   */
  async getCredentialDetail(credentialId: string): Promise<HolderCredentialDetail> {
    const response = await apiClient.get(`/holder/my-credentials/${credentialId}/`);
    const data = response.data;
    if (data) {
      data.credential_id = data.id;
      if (!data.claims) {
        const holderInfo: Record<string, any> = {};
        const fullName = data.field_values?.full_name || data.field_values?.Full_Name || data.field_values?.['Full Name'];
        const nationalId = data.field_values?.national_id || data.field_values?.nid || data.field_values?.['Verified ID'] || data.field_values?.['National ID'];
        const dob = data.field_values?.dob || data.field_values?.date_of_birth || data.field_values?.['Date of Birth'];
        const gender = data.field_values?.gender || data.field_values?.Gender;

        if (fullName) holderInfo.full_name = fullName;
        if (nationalId) holderInfo.national_id = nationalId;
        if (dob) holderInfo.date_of_birth = dob;
        if (gender) holderInfo.gender = gender;

        const credentialData: Record<string, any> = {};
        if (data.field_values) {
          const skipKeys = [
            'full_name', 'full name',
            'national_id', 'nid', 'verified id', 'national id',
            'date_of_birth', 'dob', 'date of birth',
            'gender',
            'issuer_name', 'issuer_id', 'organization_name',
            'template_name', 'template_type', 'title', 'body_text',
            'credential_title'
          ];
          for (const [key, value] of Object.entries(data.field_values)) {
            if (!skipKeys.includes(key.toLowerCase())) {
              credentialData[key] = value;
            }
          }
        }

        data.claims = {
          holder_info: holderInfo,
          issuer_info: {
            organization_name: data.issuer_info?.organization_name,
            issuer_id: data.issuer_info?.issuer_id,
          },
          credential_data: credentialData,
        };
      }
      if (!data.template_used) {
        data.template_used = {
          type: data.template_type || 'Credential',
          option: data.template_name || 'Standard',
          version: '1.0',
        };
      }
    }
    return data;
  }

  /**
   * OID4VCI metadata discovery for holder interoperability.
   */
  async getCredentialIssuerMetadata(): Promise<OpenIdCredentialIssuerMetadata> {
    const response = await apiClient.get('/credentials/oid4vci/.well-known/openid-credential-issuer');
    return response.data;
  }

  /**
   * Standard OIDC discovery endpoint.
   */
  async getOpenIdConfiguration(): Promise<OpenIdConfiguration> {
    const response = await apiClient.get('/.well-known/openid-configuration');
    return response.data;
  }
}

export const holderCredentialsApi = new HolderCredentialsApi();
