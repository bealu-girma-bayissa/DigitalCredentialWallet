import { baseClient } from '@/core/api/baseClient';
import {
  CredentialType,
  CredentialOption,
  CreateCredentialTypePayload,
  UpdateCredentialTypePayload,
  CreateCredentialOptionPayload,
} from './credential-types.types';

export const credentialTypesApi = {
  /**
   * Get all credential types for the current organization
   * Filters by organization type to only show authorized types
   * GET /api/issuer/credential-types/?organization_id={org_id}
   */
  getCredentialTypes: async (organizationId?: string): Promise<CredentialType[]> => {
    const params = organizationId ? `?organization_id=${organizationId}` : '';
    const response = await baseClient.get<any>(`/issuer/credential-types/${params}`);
    return response.data.results || response.data || [];
  },

  /**
   * Get credential types by organization type
   * GET /api/issuer/credential-types/?organization_type={type_name}
   */
  getCredentialTypesByOrgType: async (organizationTypeName?: string): Promise<CredentialType[]> => {
    const params = organizationTypeName ? `?organization_type=${organizationTypeName}` : '';
    const response = await baseClient.get<any>(`/issuer/credential-types/${params}`);
    return response.data.results || response.data || [];
  },

  /**
   * Get credential type by ID
   * GET /api/issuer/credential-types/{id}/
   */
  getCredentialType: async (id: string): Promise<CredentialType> => {
    const response = await baseClient.get<CredentialType>(`/issuer/credential-types/${id}/`);
    return response.data;
  },

  /**
   * Create a new credential type
   * POST /api/issuer/credential-types/
   */
  createCredentialType: async (payload: CreateCredentialTypePayload): Promise<CredentialType> => {
    const response = await baseClient.post<CredentialType>('/issuer/credential-types/', payload);
    return response.data;
  },

  /**
   * Update a credential type
   * PUT /api/issuer/credential-types/{id}/
   */
  updateCredentialType: async (
    id: string,
    payload: UpdateCredentialTypePayload
  ): Promise<CredentialType> => {
    const response = await baseClient.put<CredentialType>(
      `/issuer/credential-types/${id}/`,
      payload
    );
    return response.data;
  },

  /**
   * Delete a credential type
   * DELETE /api/issuer/credential-types/{id}/
   */
  deleteCredentialType: async (id: string): Promise<{ message: string }> => {
    const response = await baseClient.delete<{ message: string }>(
      `/issuer/credential-types/${id}/`
    );
    return response.data;
  },

  /**
   * Get credential options for a type
   * GET /api/issuer/credential-types/{type_id}/options/
   */
  getCredentialOptions: async (typeId: string): Promise<CredentialOption[]> => {
    const response = await baseClient.get<CredentialOption[]>(
      `/issuer/credential-types/${typeId}/options/`
    );
    return response.data.results || response.data || [];
  },

  /**
   * Get credential option by ID
   * GET /api/issuer/credential-options/{id}/
   */
  getCredentialOption: async (id: string): Promise<CredentialOption> => {
    const response = await baseClient.get<CredentialOption>(`/issuer/credential-options/${id}/`);
    return response.data;
  },

  /**
   * Create a credential option
   * POST /api/issuer/credential-options/
   */
  createCredentialOption: async (
    payload: CreateCredentialOptionPayload
  ): Promise<CredentialOption> => {
    const response = await baseClient.post<CredentialOption>(
      '/issuer/credential-options/',
      payload
    );
    return response.data;
  },

  /**
   * Update a credential option
   * PUT /api/issuer/credential-options/{id}/
   */
  updateCredentialOption: async (id: string, payload: any): Promise<CredentialOption> => {
    const response = await baseClient.put<CredentialOption>(
      `/issuer/credential-options/${id}/`,
      payload
    );
    return response.data;
  },

  /**
   * Delete a credential option
   * DELETE /api/issuer/credential-options/{id}/
   */
  deleteCredentialOption: async (id: string): Promise<{ message: string }> => {
    const response = await baseClient.delete<{ message: string }>(
      `/issuer/credential-options/${id}/`
    );
    return response.data;
  },
};
