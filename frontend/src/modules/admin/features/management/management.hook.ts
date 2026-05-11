import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { managementApi } from './management.api';

/**
 * Hook to list organizations
 */
export function useOrganizations(page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: ['organizations', page, pageSize],
        queryFn: () => managementApi.listOrganizations(page, pageSize),
    });
}

/**
 * Hook to create organization
 */
export function useCreateOrganization() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: any) => managementApi.createOrganization(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['organizations'] });
        },
    });
}

/**
 * Hook to list accreditations
 */
export function useAccreditations(page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: ['accreditations', page, pageSize],
        queryFn: () => managementApi.listAccreditations(page, pageSize),
    });
}

/**
 * Hook to approve accreditation
 */
export function useApproveAccreditation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (accreditationId: string) => managementApi.approveAccreditation(accreditationId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['accreditations'] });
        },
    });
}

/**
 * Hook to reject accreditation
 */
export function useRejectAccreditation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ accreditationId, reason }: { accreditationId: string; reason?: string }) =>
            managementApi.rejectAccreditation(accreditationId, reason),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['accreditations'] });
        },
    });
}

/**
 * Hook to list authorizations
 */
export function useAuthorizations(page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: ['authorizations', page, pageSize],
        queryFn: () => managementApi.listAuthorizations(page, pageSize),
    });
}

/**
 * Hook to approve authorization
 */
export function useApproveAuthorization() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (authorizationId: string) => managementApi.approveAuthorization(authorizationId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['authorizations'] });
        },
    });
}

/**
 * Hook to reject authorization
 */
export function useRejectAuthorization() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ authorizationId, reason }: { authorizationId: string; reason?: string }) =>
            managementApi.rejectAuthorization(authorizationId, reason),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['authorizations'] });
        },
    });
}

/**
 * Hook to get management statistics
 */
export function useManagementStats(organizations: any[] = [], accreditations: any[] = [], authorizations: any[] = []) {
    return {
        total_organizations: organizations.length,
        active_organizations: organizations.filter(o => o.is_active).length,
        pending_accreditations: accreditations.filter(a => a.status === 'pending').length,
        approved_accreditations: accreditations.filter(a => a.status === 'approved').length,
        pending_authorizations: authorizations.filter(a => a.status === 'pending').length,
        approved_authorizations: authorizations.filter(a => a.status === 'approved').length,
    };
}
