/**
 * Issuer Template Management Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { templatesApi } from './templates.api';
import type { CredentialTemplate } from './templates.types';

const TEMPLATES_QUERY_KEY = ['issuer', 'templates'];

export function useTemplates(page = 1) {
  return useQuery({
    queryKey: [...TEMPLATES_QUERY_KEY, 'list', page],
    queryFn: () => templatesApi.listTemplates(page),
    staleTime: 5 * 60 * 1000,
  });
}

export function useTemplate(templateId: string) {
  return useQuery({
    queryKey: [...TEMPLATES_QUERY_KEY, 'detail', templateId],
    queryFn: () => templatesApi.getTemplate(templateId),
    staleTime: 5 * 60 * 1000,
    enabled: !!templateId,
  });
}

export function useCreateTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof templatesApi.createTemplate>[0]) =>
      templatesApi.createTemplate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEMPLATES_QUERY_KEY });
    },
  });
}

export function useUpdateTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      templateId,
      data,
    }: {
      templateId: string;
      data: Partial<CredentialTemplate>;
    }) => templatesApi.updateTemplate(templateId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEMPLATES_QUERY_KEY });
    },
  });
}

export function useDeactivateTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (templateId: string) => templatesApi.deactivateTemplate(templateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEMPLATES_QUERY_KEY });
    },
  });
}

export function usePreviewTemplate() {
  return useMutation({
    mutationFn: ({
      templateId,
      sampleData,
    }: {
      templateId: string;
      sampleData: Record<string, any>;
    }) => templatesApi.previewTemplate(templateId, sampleData),
  });
}

export function useValidateCsv() {
  return useMutation({
    mutationFn: ({ csvFile, templateId }: { csvFile: File; templateId: string }) =>
      templatesApi.validateCsv(csvFile, templateId),
  });
}

export function useUploadCsv() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ csvFile, templateId }: { csvFile: File; templateId: string }) =>
      templatesApi.uploadCsv(csvFile, templateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEMPLATES_QUERY_KEY });
    },
  });
}
