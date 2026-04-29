import { baseClient } from '@/core/api/baseClient';
import { Template, CreateTemplatePayload, TemplateFilters } from './templates.types';

export const templatesApi = {
  /**
   * Get all templates with optional filters
   * Filters by organization_id to show only templates for the issuer's organization
   * GET /api/issuer/templates/
   */
  getTemplates: async (filters?: TemplateFilters): Promise<Template[]> => {
    const params = new URLSearchParams();
    if (filters?.organization_id) params.append('organization_id', filters.organization_id);
    if (filters?.type_id) params.append('type_id', filters.type_id);
    if (filters?.option_id) params.append('option_id', filters.option_id);
    if (filters?.is_active !== undefined) params.append('is_active', String(filters.is_active));
    const query = params.toString() ? `?${params.toString()}` : '';
    
    const response = await baseClient.get<any>(`/issuer/templates/${query}`);
    return response.data.results || response.data || [];
  },

  /**
   * Get template by ID
   * GET /api/issuer/templates/{id}/
   */
  getTemplate: async (id: string): Promise<Template> => {
    const response = await baseClient.get<Template>(`/issuer/templates/${id}/`);
    return response.data;
  },

  /**
   * Create a new template
   * POST /api/issuer/templates/
   */
  createTemplate: async (payload: CreateTemplatePayload): Promise<Template> => {
    const response = await baseClient.post<Template>('/issuer/templates/', payload);
    return response.data;
  },

  /**
   * Update a template
   * PUT /api/issuer/templates/{id}/
   */
  updateTemplate: async (id: string, payload: Partial<CreateTemplatePayload>): Promise<Template> => {
    const response = await baseClient.put<Template>(`/issuer/templates/${id}/`, payload);
    return response.data;
  },

  /**
   * Toggle template status (active/inactive)
   * PATCH /api/issuer/templates/{id}/status/
   */
  toggleTemplateStatus: async (id: string, isActive: boolean): Promise<Template> => {
    const response = await baseClient.patch<Template>(
      `/issuer/templates/${id}/status/`,
      { is_active: isActive }
    );
    return response.data;
  },

  /**
   * Delete a template
   * DELETE /api/issuer/templates/{id}/
   */
  deleteTemplate: async (id: string): Promise<{ message: string }> => {
    const response = await baseClient.delete<{ message: string }>(`/issuer/templates/${id}/`);
    return response.data;
  },
};
