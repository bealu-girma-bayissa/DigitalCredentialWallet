import { useState, useEffect } from 'react';
import { credentialTypesApi } from './credential-types.api';
import {
  CredentialType,
  CredentialOption,
  CreateCredentialTypePayload,
  UpdateCredentialTypePayload,
} from './credential-types.types';
import { toast } from 'sonner';

const formatApiError = (error: any, fallback: string): string => {
  const defaultMessage = error.response?.data?.detail || error.message || fallback;

  if (error.response?.status === 400 && typeof error.response?.data === 'object') {
    const errorData = error.response.data;
    console.error('400 Bad Request Payload Data:', errorData);

    if (errorData.non_field_errors) {
      return Array.isArray(errorData.non_field_errors)
        ? errorData.non_field_errors.join(', ')
        : errorData.non_field_errors;
    }

    if (!errorData.detail && Object.keys(errorData).length > 0) {
      return Object.entries(errorData)
        .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(', ') : errors}`)
        .join(' | ');
    }
  }

  return defaultMessage;
};

export function useCredentialTypes(organizationId?: string) {
  const [credentialTypes, setCredentialTypes] = useState<CredentialType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCredentialTypes = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Backend automatically filters by issuer's organization type
      const data = await credentialTypesApi.getCredentialTypes(organizationId);
      setCredentialTypes(data);
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to load credential types';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCredentialTypes();
  }, [organizationId]);

  const createCredentialType = async (payload: CreateCredentialTypePayload) => {
    try {
      const newType = await credentialTypesApi.createCredentialType(payload);
      toast.success('Credential type created successfully');
      await loadCredentialTypes();
      return newType;
    } catch (error: any) {
      const errorMessage = formatApiError(error, 'Failed to create credential type');
      toast.error(errorMessage);
      throw error;
    }
  };

  const updateCredentialType = async (id: string, payload: UpdateCredentialTypePayload) => {
    try {
      const updatedType = await credentialTypesApi.updateCredentialType(id, payload);
      toast.success('Credential type updated successfully');
      await loadCredentialTypes();
      return updatedType;
    } catch (error: any) {
      const errorMessage = formatApiError(error, 'Failed to update credential type');
      toast.error(errorMessage);
      throw error;
    }
  };

  const deleteCredentialType = async (id: string) => {
    try {
      await credentialTypesApi.deleteCredentialType(id);
      toast.success('Credential type deleted successfully');
      await loadCredentialTypes();
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail || error.message || 'Failed to delete credential type';
      toast.error(errorMessage);
      throw error;
    }
  };

  return {
    credentialTypes,
    isLoading,
    error,
    reload: loadCredentialTypes,
    createCredentialType,
    updateCredentialType,
    deleteCredentialType,
  };
}

export function useCredentialOptions(typeId: string | null) {
  const [options, setOptions] = useState<CredentialOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadOptions = async () => {
    if (!typeId) return;
    setIsLoading(true);
    try {
      const data = await credentialTypesApi.getCredentialOptions(typeId);
      setOptions(data);
    } catch (error: any) {
      toast.error('Failed to load credential options');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (typeId) {
      loadOptions();
    }
  }, [typeId]);

  const createOption = async (payload: any) => {
    try {
      await credentialTypesApi.createCredentialOption(payload);
      toast.success('Option created successfully');
      await loadOptions();
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail || error.message || 'Failed to create option';
      toast.error(errorMessage);
      throw error;
    }
  };

  const deleteOption = async (id: string) => {
    try {
      await credentialTypesApi.deleteCredentialOption(id);
      toast.success('Option deleted successfully');
      await loadOptions();
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail || error.message || 'Failed to delete option';
      toast.error(errorMessage);
      throw error;
    }
  };

  return {
    options,
    isLoading,
    reload: loadOptions,
    createOption,
    deleteOption,
  };
}
