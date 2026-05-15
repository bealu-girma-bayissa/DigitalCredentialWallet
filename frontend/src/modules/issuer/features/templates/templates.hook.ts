/**
 * Issuer Template Management Hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { templatesApi } from './templates.api';
import { templateIssuanceApi } from '../issuance/template-issuance.api';
import type { CredentialTemplate } from './templates.types';

const TEMPLATES_QUERY_KEY = ['issuer', 'templates'];

export function useTemplates(
  options?: number | { organization_id?: string; is_active?: boolean }
) {
  const page = typeof options === 'number' ? options : 1;
  const query = useQuery({
    queryKey: [...TEMPLATES_QUERY_KEY, 'list', page],
    queryFn: () => templatesApi.listTemplates(page),
    staleTime: 5 * 60 * 1000,
  });
  const templates = (query.data?.results || []).filter((item: any) => {
    if (typeof options !== 'object' || !options) return true;
    if (options.organization_id && item.organization_id && item.organization_id !== options.organization_id) return false;
    if (typeof options.is_active === 'boolean' && item.is_active !== options.is_active) return false;
    return true;
  });
  return { ...query, templates };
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
      templateIssuanceApi.validateBulkCsv(templateId, csvFile),
  });
}

export function useUploadCsv() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ csvFile, templateId }: { csvFile: File; templateId: string }) =>
      templateIssuanceApi.issueBulkCredentials(templateId, { csv_file: csvFile }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEMPLATES_QUERY_KEY });
    },
  });
}
