import { useState, useEffect } from 'react';
import { templatesApi } from './templates.api';
import { Template, CreateTemplatePayload, TemplateFilters } from './templates.types';
import { toast } from 'sonner';

export function useTemplates(filters?: TemplateFilters) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTemplates = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await templatesApi.getTemplates(filters);
      setTemplates(data);
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to load templates';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, [filters?.organization_id, filters?.type_id, filters?.option_id, filters?.is_active]);

  const createTemplate = async (payload: CreateTemplatePayload) => {
    try {
      const newTemplate = await templatesApi.createTemplate(payload);
      toast.success('Template created successfully');
      await loadTemplates();
      return newTemplate;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || error.message || 'Failed to create template';
      toast.error(errorMessage);
      throw error;
    }
  };

  const updateTemplate = async (id: string, payload: Partial<CreateTemplatePayload>) => {
    try {
      const updatedTemplate = await templatesApi.updateTemplate(id, payload);
      toast.success('Template updated successfully');
      await loadTemplates();
      return updatedTemplate;
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || error.message || 'Failed to update template';
      toast.error(errorMessage);
      throw error;
    }
  };

  const toggleStatus = async (id: string, isActive: boolean) => {
    try {
      await templatesApi.toggleTemplateStatus(id, isActive);
      toast.success(`Template ${isActive ? 'activated' : 'deactivated'} successfully`);
      await loadTemplates();
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || error.message || 'Failed to update template status';
      toast.error(errorMessage);
      throw error;
    }
  };

  const deleteTemplate = async (id: string) => {
    try {
      await templatesApi.deleteTemplate(id);
      toast.success('Template deleted successfully');
      await loadTemplates();
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || error.message || 'Failed to delete template';
      toast.error(errorMessage);
      throw error;
    }
  };

  return {
    templates,
    isLoading,
    error,
    reload: loadTemplates,
    createTemplate,
    updateTemplate,
    toggleStatus,
    deleteTemplate,
  };
}

export function useTemplateDetail(id: string | null) {
  const [template, setTemplate] = useState<Template | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!id) {
      setTemplate(null);
      return;
    }

    const loadTemplate = async () => {
      setIsLoading(true);
      try {
        const data = await templatesApi.getTemplate(id);
        setTemplate(data);
      } catch (error: any) {
        toast.error('Failed to load template details');
      } finally {
        setIsLoading(false);
      }
    };

    loadTemplate();
  }, [id]);

  return {
    template,
    isLoading,
  };
}
