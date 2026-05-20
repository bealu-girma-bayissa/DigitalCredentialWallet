/**
 * Holder Workflow Hooks
 * State management for holder operations including credentials, verification tracking, and statistics
 */

import { useQuery, useMutation } from '@tanstack/react-query';
import { holderCredentialsApi } from '../credentials/credentials.api';
import type {
  HolderCredentialStats,
  CredentialVerificationActivity,
  VerificationSummary,
  CredentialDownload,
  HolderCredentialDetail,
  HolderCredentialListResponse,
} from '../credentials/credentials.api';

const HOLDER_QUERY_KEY = ['holder'];
const WORKFLOW_QUERY_KEY = [...HOLDER_QUERY_KEY, 'workflow'];
const CREDENTIALS_QUERY_KEY = [...WORKFLOW_QUERY_KEY, 'credentials'];
const VERIFICATION_QUERY_KEY = [...WORKFLOW_QUERY_KEY, 'verification'];

// Credential Statistics
export function useCredentialStats() {
  return useQuery({
    queryKey: [...CREDENTIALS_QUERY_KEY, 'stats'],
    queryFn: () => holderCredentialsApi.getCredentialStats(),
    staleTime: 10 * 60 * 1000,
  });
}

// Credential List
export function useHolderCredentials(filters?: {
  status?: 'active' | 'revoked' | 'expired';
  template_id?: string;
  start_date?: string;
  end_date?: string;
}) {
  return useQuery({
    queryKey: [...CREDENTIALS_QUERY_KEY, 'list', filters],
    queryFn: () => holderCredentialsApi.listCredentials(filters),
    staleTime: 5 * 60 * 1000,
  });
}

// Credential Detail
export function useHolderCredentialDetail(credentialId: string) {
  return useQuery({
    queryKey: [...CREDENTIALS_QUERY_KEY, 'detail', credentialId],
    queryFn: () => holderCredentialsApi.getCredentialDetail(credentialId),
    staleTime: 5 * 60 * 1000,
    enabled: !!credentialId,
  });
}

// Credential Download
export function useDownloadCredential() {
  return useMutation({
    mutationFn: (credentialId: string) => holderCredentialsApi.downloadCredential(credentialId),
  });
}

// Verification Activity
export function useCredentialVerificationActivity(credentialId: string) {
  return useQuery({
    queryKey: [...VERIFICATION_QUERY_KEY, 'activity', credentialId],
    queryFn: () => holderCredentialsApi.getCredentialVerificationActivity(credentialId),
    staleTime: 5 * 60 * 1000,
    enabled: !!credentialId,
  });
}

// Verification Summary
export function useVerificationSummary() {
  return useQuery({
    queryKey: [...VERIFICATION_QUERY_KEY, 'summary'],
    queryFn: () => holderCredentialsApi.getVerificationSummary(),
    staleTime: 10 * 60 * 1000,
  });
}
