import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { presentationApi, type CreatePresentationRequest, type Presentation } from './presentations.api';
import type { PresentationHistoryItem, PresentationStats } from './presentations.types';

/**
 * Hook to list all presentations
 */
export function usePresentations() {
    return useQuery({
        queryKey: ['presentations'],
        queryFn: () => presentationApi.listPresentations(),
    });
}

/**
 * Hook to list presentation history with pagination
 */
export function usePresentationHistory(page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: ['presentations', 'history', page, pageSize],
        queryFn: () => presentationApi.listPresentationHistory(page, pageSize),
    });
}

/**
 * Hook to get a specific presentation
 */
export function usePresentation(id: string) {
    return useQuery({
        queryKey: ['presentations', id],
        queryFn: () => presentationApi.getPresentation(id),
        enabled: !!id,
    });
}

/**
 * Hook to get verification result for a presentation
 */
export function useVerificationResult(presentationId: string) {
    return useQuery({
        queryKey: ['presentations', presentationId, 'verification-result'],
        queryFn: () => presentationApi.getVerificationResult(presentationId),
        enabled: !!presentationId,
    });
}

/**
 * Hook to create a presentation
 */
export function useCreatePresentation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CreatePresentationRequest) => presentationApi.createPresentation(payload),
        onSuccess: (data) => {
            // Invalidate presentations list
            queryClient.invalidateQueries({ queryKey: ['presentations'] });
            queryClient.invalidateQueries({ queryKey: ['presentations', 'history'] });
            // Add new presentation to cache
            queryClient.setQueryData(['presentations', data.id], data);
        },
    });
}

/**
 * Hook to get presentation statistics
 */
export function usePresentationStats(presentations: PresentationHistoryItem[] = []): PresentationStats {
    return {
        total: presentations.length,
        verified: presentations.filter(p => p.status === 'verified').length,
        pending: presentations.filter(p => p.status === 'pending').length,
        failed: presentations.filter(p => p.status === 'failed').length,
        expired: presentations.filter(p => p.status === 'expired').length,
    };
}

/**
 * Hook to get presentation status color
 */
export function usePresentationStatusColor(status: string): string {
    const colors: Record<string, string> = {
        verified: '#10B981',    // green
        pending: '#F59E0B',     // amber
        failed: '#EF4444',      // red
        expired: '#6B7280',     // gray
    };
    return colors[status] || '#6B7280';
}

/**
 * Hook to get presentation status label
 */
export function usePresentationStatusLabel(status: string): string {
    const labels: Record<string, string> = {
        verified: 'Verified',
        pending: 'Pending',
        failed: 'Failed',
        expired: 'Expired',
    };
    return labels[status] || status;
}
