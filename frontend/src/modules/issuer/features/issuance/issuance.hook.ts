import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { issuanceApi, type CreateIssuancePayload, type RevokeCredentialPayload } from './issuance.api';
import type { IssuanceStats } from './issuance.types';

/**
 * Hook to create an issuance
 */
export function useCreateIssuance() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreateIssuancePayload) => issuanceApi.createIssuance(payload),
        onSuccess: () => {
            // Invalidate issuances list
            queryClient.invalidateQueries({ queryKey: ['issuances'] });
        },
    });
}

/**
 * Hook to list issuances
 */
export function useIssuances(page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: ['issuances', page, pageSize],
        queryFn: () => issuanceApi.listIssuances(page, pageSize),
    });
}

/**
 * Hook to get a specific issuance
 */
export function useIssuance(id: string) {
    return useQuery({
        queryKey: ['issuances', id],
        queryFn: () => issuanceApi.getIssuance(id),
        enabled: !!id,
    });
}

/**
 * Hook to revoke a credential
 */
export function useRevokeCredential() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: RevokeCredentialPayload) => issuanceApi.revokeCredential(payload),
        onSuccess: () => {
            // Invalidate revocations list
            queryClient.invalidateQueries({ queryKey: ['revocations'] });
            queryClient.invalidateQueries({ queryKey: ['issuances'] });
        },
    });
}

/**
 * Hook to list revocations
 */
export function useRevocations(page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: ['revocations', page, pageSize],
        queryFn: () => issuanceApi.listRevocations(page, pageSize),
    });
}

/**
 * Hook to list status lists
 */
export function useStatusLists(page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: ['status-lists', page, pageSize],
        queryFn: () => issuanceApi.listStatusLists(page, pageSize),
    });
}

/**
 * Hook to get issuance statistics
 */
export function useIssuanceStats(issuances: any[] = [], revocations: any[] = []): IssuanceStats {
    return {
        total_issued: issuances.filter(i => i.status === 'issued').length,
        pending_issuances: issuances.filter(i => i.status === 'pending').length,
        failed_issuances: issuances.filter(i => i.status === 'failed').length,
        total_revoked: revocations.length,
    };
}

/**
 * Hook to get issuance status color
 */
export function useIssuanceStatusColor(status: string): string {
    const colors: Record<string, string> = {
        pending: '#F59E0B',     // amber
        issued: '#10B981',      // green
        failed: '#EF4444',      // red
    };
    return colors[status] || '#6B7280';
}

/**
 * Hook to get issuance status label
 */
export function useIssuanceStatusLabel(status: string): string {
    const labels: Record<string, string> = {
        pending: 'Pending',
        issued: 'Issued',
        failed: 'Failed',
    };
    return labels[status] || status;
}
