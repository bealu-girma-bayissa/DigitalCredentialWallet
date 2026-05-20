/**
 * Issuer Template Management API Service for Mobile App
 */

import { ApiClient } from '../api/client';
import { getApiConfig } from '../api/config';

export interface CredentialTemplate {
  id: string;
  credential_type: string;
  credential_option: string | null;
  schema_json: Record<string, any>;
  version: number;
  is_active: boolean;
  created_at: string;
}

export interface TemplatePreview {
  template_id: string;
  credential_type: string;
  schema: Record<string, any>;
  sample_data: Record<string, any>;
  claims: Array<{
    field_name: string;
    label: string;
    type: string;
    required: boolean;
  }>;
}

export interface BulkUploadValidation {
  valid: boolean;
  headers: string[];
  missing_fields: string[];
  missing_template_fields: string[];
  row_count: number;
}

export interface BulkUploadResult {
  total: number;
  success: number;
  failed: number;
  errors: Array<{
    row: number;
    error: string;
  }>;
}

class TemplateApi {
  private apiClient: ApiClient;

  constructor() {
    const config = getApiConfig();
    this.apiClient = new ApiClient(config);
  }

  async listTemplates(page = 1): Promise<{ count: number; results: CredentialTemplate[] }> {
    try {
      const response = await this.apiClient.get('/issuer/templates/', { params: { page } });
      return response.data;
    } catch (error) {
      console.error('[TemplateApi] Error listing templates:', error);
      throw error;
    }
  }

  async createTemplate(data: {
    credential_type_id: string;
    credential_option_id?: string | null;
    schema_json: Record<string, any>;
    version?: number;
  }): Promise<CredentialTemplate> {
    try {
      const response = await this.apiClient.post('/issuer/templates/', data);
      return response.data;
    } catch (error) {
      console.error('[TemplateApi] Error creating template:', error);
      throw error;
    }
  }

  async getTemplate(templateId: string): Promise<CredentialTemplate> {
    try {
      const response = await this.apiClient.get(`/issuer/templates/${templateId}/`);
      return response.data;
    } catch (error) {
      console.error('[TemplateApi] Error getting template:', error);
      throw error;
    }
  }

  async updateTemplate(
    templateId: string,
    data: Partial<CredentialTemplate>
  ): Promise<CredentialTemplate> {
    try {
      const response = await this.apiClient.put(`/issuer/templates/${templateId}/`, data);
      return response.data;
    } catch (error) {
      console.error('[TemplateApi] Error updating template:', error);
      throw error;
    }
  }

  async deactivateTemplate(templateId: string): Promise<{ message: string }> {
    try {
      const response = await this.apiClient.delete(`/issuer/templates/${templateId}/`);
      return response.data;
    } catch (error) {
      console.error('[TemplateApi] Error deactivating template:', error);
      throw error;
    }
  }

  async previewTemplate(
    templateId: string,
    sampleData: Record<string, any>
  ): Promise<TemplatePreview> {
    try {
      const response = await this.apiClient.post(
        `/issuer/templates/${templateId}/preview/`,
        { sample_data: sampleData }
      );
      return response.data;
    } catch (error) {
      console.error('[TemplateApi] Error previewing template:', error);
      throw error;
    }
  }

  async validateCsv(
    csvFile: File,
    templateId: string
  ): Promise<BulkUploadValidation> {
    try {
      const formData = new FormData();
      formData.append('csv_file', csvFile);
      formData.append('template_id', templateId);

      const response = await this.apiClient.post('/issuer/bulk/validate/', formData);
      return response.data;
    } catch (error) {
      console.error('[TemplateApi] Error validating CSV:', error);
      throw error;
    }
  }

  async uploadCsv(
    csvFile: File,
    templateId: string
  ): Promise<BulkUploadResult> {
    try {
      const formData = new FormData();
      formData.append('csv_file', csvFile);
      formData.append('template_id', templateId);

      const response = await this.apiClient.post('/issuer/bulk/upload/', formData);
      return response.data;
    } catch (error) {
      console.error('[TemplateApi] Error uploading CSV:', error);
      throw error;
    }
  }
}

export const templateApi = new TemplateApi();
