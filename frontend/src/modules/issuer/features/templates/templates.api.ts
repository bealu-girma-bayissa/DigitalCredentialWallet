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
      '/credentials/issuer/templates-legacy/',
      { params: { page } }
    );
    return response.data;
  }

  /**
   * Create a new template
   */
  async createTemplate(data: {
    credential_type_id?: string;
    schema_json?: Record<string, any>;
    version?: number;
    name: string;
    description?: string;
    template_type?: string;
    orientation?: string;
    font_style?: string;
    border_style?: string;
    accent_color?: string;
    title?: string;
    body_text?: string;
    background_image_url?: string;
    background_preset?: string;
    logo_position?: Record<string, any>;
    seal_position?: Record<string, any>;
    qr_code_position?: Record<string, any>;
    signature_position?: Record<string, any>;
  }): Promise<CredentialTemplate> {
    const response = await baseClient.post<CredentialTemplate>('/credentials/issuer/templates-legacy/', data);
    return response.data;
  }

  /**
   * Get template detail
   */
  async getTemplate(templateId: string): Promise<CredentialTemplate> {
    const response = await baseClient.get<CredentialTemplate>(`/credentials/issuer/templates-legacy/${templateId}/`);
    return response.data;
  }

  /**
   * Update template
   */
  async updateTemplate(
    templateId: string,
    data: Partial<CredentialTemplate>
  ): Promise<CredentialTemplate> {
    const response = await baseClient.patch<CredentialTemplate>(
      `/credentials/issuer/templates-legacy/${templateId}/`,
      data
    );
    return response.data;
  }

  /**
   * Deactivate template
   */
  async deactivateTemplate(templateId: string): Promise<{ message: string }> {
    const response = await baseClient.delete<{ message: string }>(
      `/credentials/issuer/templates-legacy/${templateId}/`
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
      `/credentials/issuer/templates-legacy/${templateId}/preview/`,
      { sample_data: sampleData }
    );
    return response.data;
  }

  /**
   * Add field to template
   */
  async addField(
    templateId: string,
    fieldData: {
      field_name: string;
      label: string;
      field_type: string;
      is_required?: boolean;
      default_value?: string;
      dropdown_options?: string[];
      position?: Record<string, any>;
      order?: number;
    }
  ): Promise<any> {
    const response = await baseClient.post<any>(
      `/credentials/issuer/templates/${templateId}/fields/`,
      fieldData
    );
    return response.data;
  }

  /**
   * Get template fields
   */
  async getFields(templateId: string): Promise<any[]> {
    const response = await baseClient.get<any[]>(
      `/credentials/issuer/templates/${templateId}/fields/`
    );
    return response.data;
  }

  /**
   * Update template field
   */
  async updateField(
    templateId: string,
    fieldId: string,
    fieldData: Partial<any>
  ): Promise<any> {
    const response = await baseClient.patch<any>(
      `/credentials/issuer/templates/${templateId}/fields/${fieldId}/`,
      fieldData
    );
    return response.data;
  }

  /**
   * Delete template field
   */
  async deleteField(templateId: string, fieldId: string): Promise<void> {
    await baseClient.delete(`/credentials/issuer/templates/${templateId}/fields/${fieldId}/`);
  }
}

export const templatesApi = new TemplatesApi();
