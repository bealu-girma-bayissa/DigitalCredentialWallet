import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { verificationApi, type CreateVerificationRequestPayload, type VerificationRequest, type VerificationResult } from './verification.api';
import type { VerificationStats } from './verification.types';

/**
 * Hook to create a verification request
 */
export function useCreateVerificationRequest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateVerificationRequestPayload) => verificationApi.createVerificationRequest(payload),
        onSuccess: (data) => {
            // Invalidate verification requests list
            queryClient.invalidateQueries({ queryKey: ['verification-requests'] });
            // Add new request to cache
            queryClient.setQueryData(['verification-requests', data.id], data);
        },
    });
}

/**
 * Hook to list verification requests
 */
export function useVerificationRequests(page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: ['verification-requests', page, pageSize],
        queryFn: () => verificationApi.listVerificationRequests(page, pageSize),
    });
}

/**
 * Hook to get a specific verification request
 */
export function useVerificationRequest(id: string) {
    return useQuery({
        queryKey: ['verification-requests', id],
        queryFn: () => verificationApi.getVerificationRequest(id),
        enabled: !!id,
    });
}

/**
 * Hook to list verification results
 */
export function useVerificationResults(page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: ['verification-results', page, pageSize],
        queryFn: () => verificationApi.listVerificationResults(page, pageSize),
    });
}

/**
 * Hook to get a specific verification result
 */
export function useVerificationResult(id: string) {
    return useQuery({
        queryKey: ['verification-results', id],
        queryFn: () => verificationApi.getVerificationResult(id),
        enabled: !!id,
    });
}

/**
 * Hook to verify a presentation
 */
export function useVerifyPresentation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (presentationId: string) => verificationApi.verifyPresentation(presentationId),
        onSuccess: (data) => {
            // Invalidate verification results
            queryClient.invalidateQueries({ queryKey: ['verification-results'] });
            // Add result to cache
            queryClient.setQueryData(['verification-results', data.id], data);
        },
    });
}

/**
 * Hook to get verification statistics
 */
export function useVerificationStats(requests: VerificationRequest[] = [], results: VerificationResult[] = []): VerificationStats {
    return {
        total_requests: requests.length,
        pending_requests: requests.filter(r => r.status === 'pending').length,
        completed_requests: requests.filter(r => r.status === 'completed').length,
        expired_requests: requests.filter(r => r.status === 'expired').length,
        total_verifications: results.length,
        successful_verifications: results.filter(r => r.is_valid).length,
        failed_verifications: results.filter(r => !r.is_valid).length,
    };
}

/**
 * Hook to get verification status color
 */
export function useVerificationStatusColor(status: string): string {
    const colors: Record<string, string> = {
        pending: '#F59E0B',     // amber
        completed: '#10B981',   // green
        expired: '#6B7280',     // gray
        valid: '#10B981',       // green
        invalid: '#EF4444',     // red
    };
    return colors[status] || '#6B7280';
}

/**
 * Hook to get verification status label
 */
export function useVerificationStatusLabel(status: string): string {
    const labels: Record<string, string> = {
        pending: 'Pending',
        completed: 'Completed',
        expired: 'Expired',
        valid: 'Valid',
        invalid: 'Invalid',
    };
    return labels[status] || status;
}
