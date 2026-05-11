/**
 * Issuer Template Management API Service
 */

import { baseClient } from '@/core/api';
import type {
  CredentialTemplate,
  TemplatePreview,
  BulkUploadValidation,
  BulkUploadResult,
  PaginatedResponse
} from './templates.types';

class TemplatesApi {
  /**
   * List templates for issuer
   */
  async listTemplates(page = 1): Promise<PaginatedResponse<CredentialTemplate>> {
    const response = await baseClient.get<PaginatedResponse<CredentialTemplate>>(
      '/issuer/templates/',
      { params: { page } }
    );
    return response.data;
  }

  /**
   * Create a new template
   */
  async createTemplate(data: {
    credential_type_id: string;
    credential_option_id?: string | null;
    schema_json: Record<string, any>;
    version?: number;
  }): Promise<CredentialTemplate> {
    const response = await baseClient.post<CredentialTemplate>('/issuer/templates/', data);
    return response.data;
  }

  /**
   * Get template detail
   */
  async getTemplate(templateId: string): Promise<CredentialTemplate> {
    const response = await baseClient.get<CredentialTemplate>(`/issuer/templates/${templateId}/`);
    return response.data;
  }

  /**
   * Update template
   */
  async updateTemplate(
    templateId: string,
    data: Partial<CredentialTemplate>
  ): Promise<CredentialTemplate> {
    const response = await baseClient.put<CredentialTemplate>(
      `/issuer/templates/${templateId}/`,
      data
    );
    return response.data;
  }

  /**
   * Deactivate template
   */
  async deactivateTemplate(templateId: string): Promise<{ message: string }> {
    const response = await baseClient.delete<{ message: string }>(
      `/issuer/templates/${templateId}/`
    );
    return response.data;
  }

  /**
   * Preview template with sample data
   */
  async previewTemplate(
    templateId: string,
    sampleData: Record<string, any>
  ): Promise<TemplatePreview> {
    const response = await baseClient.post<TemplatePreview>(
      `/issuer/templates/${templateId}/preview/`,
      { sample_data: sampleData }
    );
    return response.data;
  }

  /**
   * Validate CSV format before upload
   */
  async validateCsv(
    csvFile: File,
    templateId: string
  ): Promise<BulkUploadValidation> {
    const formData = new FormData();
    formData.append('csv_file', csvFile);
    formData.append('template_id', templateId);

    const response = await baseClient.post<BulkUploadValidation>(
      '/issuer/bulk/validate/',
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
   * Upload CSV for bulk credential issuance
   */
  async uploadCsv(
    csvFile: File,
    templateId: string
  ): Promise<BulkUploadResult> {
    const formData = new FormData();
    formData.append('csv_file', csvFile);
    formData.append('template_id', templateId);

    const response = await baseClient.post<BulkUploadResult>(
      '/issuer/bulk/upload/',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }
}

export const templatesApi = new TemplatesApi();
