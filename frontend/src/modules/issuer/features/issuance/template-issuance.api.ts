/**
 * Template-based Credential Issuance API Service
 */

import { baseClient } from '@/core/api';

export interface SingleCredentialIssuePayload {
  holder_email: string;
  field_values: Record<string, any>;
  expiry_days?: number;
  reason?: string;
}

export interface BulkCredentialIssuePayload {
  csv_file: File;
  expiry_days?: number;
}

export interface BulkValidationResult {
  valid: boolean;
  row_count: number;
  template_fields: string[];
  csv_fields: string[];
  error?: string;
  missing_fields?: string[];
}

export interface BulkIssuanceResult {
  row: number;
  holder_email: string;
  status: 'success' | 'failed';
  credential_id?: string;
  error?: string;
}

export interface BulkIssuanceResponse {
  total: number;
  success: number;
  failed: number;
  results: BulkIssuanceResult[];
}

export interface IssuedCredential {
  id: string;
  credential_uuid: string;
  holder_did: string;
  issuer_did: string;
  status: 'active' | 'revoked' | 'expired';
  issued_at: string;
  expires_at?: string;
  render_metadata: {
    template_id: string;
    template_name: string;
    field_values: Record<string, any>;
    issuer_logo_url?: string;
    issuer_seal_url?: string;
    issuer_brand_color?: string;
    issuer_id?: string;
  };
}

export interface CredentialPreview {
  template_id: string;
  template_name: string;
  rendered_content: string;
  field_values: Record<string, any>;
  qr_code: string;
  issuer_info: {
    name: string;
    logo_url?: string;
    seal_url?: string;
    brand_color: string;
    issuer_id?: string;
  };
}

export interface IssuanceStats {
  total_issued: number;
  active: number;
  revoked: number;
  expired: number;
  by_template: Record<string, {
    template_name: string;
    total: number;
    active: number;
    revoked: number;
    expired: number;
  }>;
  by_date: Array<{
    date: string;
    total: number;
    active: number;
    revoked: number;
    expired: number;
  }>;
}

export interface TemplateStats {
  template_id: string;
  template_name: string;
  total_issued: number;
  active: number;
  revoked: number;
  expired: number;
  by_date: Array<{
    date: string;
    total: number;
    active: number;
    revoked: number;
    expired: number;
  }>;
  recent_issuances: Array<{
    id: string;
    holder_did: string;
    issued_at: string;
    status: string;
  }>;
}

export interface HolderStats {
  unique_holders: number;
  multi_credential_holders: number;
  top_holders: Array<{
    holder_did: string;
    count: number;
  }>;
}

export interface RevocationStats {
  total_revoked: number;
  total_expired: number;
  revocation_reasons: Array<{
    reason: string;
    count: number;
  }>;
  revocation_timeline: Array<{
    date: string;
    count: number;
  }>;
}

export interface PerformanceMetrics {
  total_issued: number;
  avg_per_day: number;
  peak_day?: string;
  peak_count: number;
  revocation_rate: number;
  active_rate: number;
}

class TemplateIssuanceApi {
  /**
   * Issue a single credential from a template
   */
  async issueSingleCredential(
    templateId: string,
    payload: SingleCredentialIssuePayload
  ): Promise<IssuedCredential> {
    const response = await baseClient.post<IssuedCredential>(
      `/credentials/issuer/templates/${templateId}/issue/`,
      payload
    );
    return response.data;
  }

  /**
   * Validate CSV file for bulk issuance
   */
  async validateBulkCsv(
    templateId: string,
    csvFile: File
  ): Promise<BulkValidationResult> {
    const formData = new FormData();
    formData.append('csv_file', csvFile);

    const response = await baseClient.post<BulkValidationResult>(
      `/credentials/issuer/templates/${templateId}/bulk-validate/`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }

  /**
   * Issue credentials in bulk from CSV file
   */
  async issueBulkCredentials(
    templateId: string,
    payload: BulkCredentialIssuePayload
  ): Promise<BulkIssuanceResponse> {
    const formData = new FormData();
    formData.append('csv_file', payload.csv_file);
    if (payload.expiry_days) {
      formData.append('expiry_days', payload.expiry_days.toString());
    }

    const response = await baseClient.post<BulkIssuanceResponse>(
      `/credentials/issuer/templates/${templateId}/bulk-issue/`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }

  /**
   * List issued credentials
   */
  async listIssuedCredentials(
    templateId?: string,
    status?: string,
    startDate?: string,
    endDate?: string
  ): Promise<IssuedCredential[]> {
    const params = new URLSearchParams();
    if (templateId) params.append('template_id', templateId);
    if (status) params.append('status', status);
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);

    const response = await baseClient.get<IssuedCredential[]>(
      `/credentials/issuer/issuance/credentials/?${params.toString()}`
    );
    return response.data;
  }

  /**
   * Get issued credential details
   */
  async getIssuedCredential(credentialId: string): Promise<IssuedCredential> {
    const response = await baseClient.get<IssuedCredential>(
      `/credentials/issuer/issuance/credentials/${credentialId}/`
    );
    return response.data;
  }

  /**
   * Revoke a credential
   */
  async revokeCredential(
    credentialId: string,
    reason?: string
  ): Promise<IssuedCredential> {
    const response = await baseClient.post<IssuedCredential>(
      `/credentials/issuer/issuance/credentials/${credentialId}/revoke/`,
      { reason }
    );
    return response.data;
  }

  /**
   * Manually expire a credential
   */
  async expireCredential(
    credentialId: string,
    reason?: string
  ): Promise<IssuedCredential> {
    const response = await baseClient.post<IssuedCredential>(
      `/credentials/issuer/issuance/credentials/${credentialId}/expire/`,
      { reason }
    );
    return response.data;
  }

  /**
   * Set credential expiry date
   */
  async setCredentialExpiry(
    credentialId: string,
    expiryDays: number
  ): Promise<IssuedCredential> {
    const response = await baseClient.post<IssuedCredential>(
      `/credentials/issuer/issuance/credentials/${credentialId}/set-expiry/`,
      { expiry_days: expiryDays }
    );
    return response.data;
  }

  /**
   * Get organization-wide issuance statistics
   */
  async getOrganizationStats(): Promise<IssuanceStats> {
    const response = await baseClient.get<IssuanceStats>(
      '/credentials/issuer/stats/organization/'
    );
    return response.data;
  }

  /**
   * Get template-specific statistics
   */
  async getTemplateStats(templateId: string): Promise<TemplateStats> {
    const response = await baseClient.get<TemplateStats>(
      `/credentials/issuer/stats/templates/${templateId}/`
    );
    return response.data;
  }

  /**
   * Get holder statistics
   */
  async getHolderStats(): Promise<HolderStats> {
    const response = await baseClient.get<HolderStats>(
      '/credentials/issuer/stats/holders/'
    );
    return response.data;
  }

  /**
   * Get revocation statistics
   */
  async getRevocationStats(): Promise<RevocationStats> {
    const response = await baseClient.get<RevocationStats>(
      '/credentials/issuer/stats/revocations/'
    );
    return response.data;
  }

  /**
   * Get performance metrics
   */
  async getPerformanceMetrics(): Promise<PerformanceMetrics> {
    const response = await baseClient.get<PerformanceMetrics>(
      '/credentials/issuer/stats/performance/'
    );
    return response.data;
  }
}

export const templateIssuanceApi = new TemplateIssuanceApi();
