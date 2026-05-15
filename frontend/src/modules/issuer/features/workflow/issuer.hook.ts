/**
 * Issuer Workflow Hooks
 * State management for issuer operations across templates, issuance, and credentials
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { issuanceApi } from '../issuance/issuance.api';
import { templateIssuanceApi } from '../issuance/template-issuance.api';
import type { IssuanceRequest, CreateIssuancePayload, RevokeCredentialPayload } from '../issuance/issuance.api';
import type { SingleCredentialIssuePayload, BulkCredentialIssuePayload } from '../issuance/template-issuance.api';

const ISSUER_QUERY_KEY = ['issuer'];
const WORKFLOW_QUERY_KEY = [...ISSUER_QUERY_KEY, 'workflow'];
const ISSUANCE_QUERY_KEY = [...WORKFLOW_QUERY_KEY, 'issuance'];
const CREDENTIALS_QUERY_KEY = [...WORKFLOW_QUERY_KEY, 'credentials'];

// Issuance Requests
export function useIssuances(page = 1, pageSize = 50) {
  return useQuery({
    queryKey: [...ISSUANCE_QUERY_KEY, 'list', page, pageSize],
    queryFn: () => issuanceApi.listIssuances(page, pageSize),
    staleTime: 5 * 60 * 1000,
  });
}

export function useIssuanceDetail(id: string) {
  return useQuery({
    queryKey: [...ISSUANCE_QUERY_KEY, 'detail', id],
    queryFn: () => issuanceApi.getIssuance(id),
    staleTime: 5 * 60 * 1000,
    enabled: !!id,
  });
}

export function useCreateIssuance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateIssuancePayload) => issuanceApi.createIssuance(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ISSUANCE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CREDENTIALS_QUERY_KEY });
    },
  });
}

// Template-based Issuance
export function useSingleCredentialIssue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SingleCredentialIssuePayload & { template_id: string }) =>
      templateIssuanceApi.issueSingleCredential(payload.template_id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ISSUANCE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CREDENTIALS_QUERY_KEY });
    },
  });
}

export function useBulkCredentialIssue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: BulkCredentialIssuePayload & { template_id: string }) =>
      templateIssuanceApi.issueBulkCredentials(payload.template_id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ISSUANCE_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: CREDENTIALS_QUERY_KEY });
    },
  });
}

export function useValidateBulkCSV() {
  return useMutation({
    mutationFn: (payload: { template_id: string; csv_content: string }) =>
      templateIssuanceApi.validateBulkCsv(
        payload.template_id,
        new File([payload.csv_content], 'bulk.csv', { type: 'text/csv' })
      ),
  });
}

// Revocation
export function useRevokeCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RevokeCredentialPayload) => issuanceApi.revokeCredential(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CREDENTIALS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ISSUANCE_QUERY_KEY });
    },
  });
}

export function useRevocations(page = 1, pageSize = 50) {
  return useQuery({
    queryKey: [...CREDENTIALS_QUERY_KEY, 'revocations', page, pageSize],
    queryFn: () => issuanceApi.listRevocations(page, pageSize),
    staleTime: 5 * 60 * 1000,
  });
}

// Status Lists
export function useStatusLists(page = 1, pageSize = 50) {
  return useQuery({
    queryKey: [...CREDENTIALS_QUERY_KEY, 'status-lists', page, pageSize],
    queryFn: () => issuanceApi.listStatusLists(page, pageSize),
    staleTime: 10 * 60 * 1000,
  });
}

// Issuance Statistics
export function useIssuanceStats() {
  return useQuery({
    queryKey: [...ISSUANCE_QUERY_KEY, 'stats'],
    queryFn: () => templateIssuanceApi.getOrganizationStats(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useTemplateStats(templateId?: string) {
  return useQuery({
    queryKey: [...ISSUANCE_QUERY_KEY, 'template-stats', templateId],
    queryFn: () => templateIssuanceApi.getTemplateStats(templateId!),
    staleTime: 10 * 60 * 1000,
    enabled: !!templateId,
  });
}

export function useHolderStats(templateId?: string) {
  return useQuery({
    queryKey: [...ISSUANCE_QUERY_KEY, 'holder-stats', templateId],
    queryFn: () => templateIssuanceApi.getHolderStats(),
    staleTime: 10 * 60 * 1000,
    enabled: !!templateId,
  });
}

export function useRevocationStats() {
  return useQuery({
    queryKey: [...CREDENTIALS_QUERY_KEY, 'revocation-stats'],
    queryFn: () => templateIssuanceApi.getRevocationStats(),
    staleTime: 10 * 60 * 1000,
  });
}

export function usePerformanceMetrics() {
  return useQuery({
    queryKey: [...ISSUANCE_QUERY_KEY, 'performance-metrics'],
    queryFn: () => templateIssuanceApi.getPerformanceMetrics(),
    staleTime: 10 * 60 * 1000,
  });
}
