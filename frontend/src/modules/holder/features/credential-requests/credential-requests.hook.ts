/**
 * Credential Requests Hooks
 * 
 * React hooks for managing credential requests
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { credentialRequestsApi } from './credential-requests.api';
import type {
    CredentialRequestPayload,
    CredentialRequestResponse,
    CredentialRequestHistory,
    CredentialRequestDetail,
    RequestCatalogResponse,
} from './credential-requests.types';

// Query keys
const credentialRequestsKeys = {
    all: ['credentialRequests'] as const,
    lists: () => [...credentialRequestsKeys.all, 'list'] as const,
    list: (limit?: number, offset?: number) => [...credentialRequestsKeys.lists(), { limit, offset }] as const,
    details: () => [...credentialRequestsKeys.all, 'detail'] as const,
    detail: (id: string) => [...credentialRequestsKeys.details(), id] as const,
    catalog: () => [...credentialRequestsKeys.all, 'catalog'] as const,
    catalogWithParams: (params?: any) => [...credentialRequestsKeys.catalog(), params] as const,
    organizationTypes: () => [...credentialRequestsKeys.all, 'organizationTypes'] as const,
    organizationsByType: (typeId: string) => [...credentialRequestsKeys.all, 'organizationsByType', typeId] as const,
    credentialTypesByOrgType: (typeId: string) => [...credentialRequestsKeys.all, 'credentialTypesByOrgType', typeId] as const,
};

/**
 * Hook to list credential request history
 */
export function useListRequestHistory(limit?: number, offset?: number) {
    return useQuery({
        queryKey: credentialRequestsKeys.list(limit, offset),
        queryFn: () => credentialRequestsApi.listRequestHistory(limit, offset),
        staleTime: 5 * 60 * 1000, // 5 minutes
    });
}

/**
 * Hook to get a specific credential request
 */
export function useGetCredentialRequest(requestId: string) {
    return useQuery({
        queryKey: credentialRequestsKeys.detail(requestId),
        queryFn: () => credentialRequestsApi.getRequest(requestId),
        enabled: !!requestId,
        staleTime: 5 * 60 * 1000,
    });
}

/**
 * Hook to create a credential request
 */
export function useCreateCredentialRequest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: CredentialRequestPayload) => credentialRequestsApi.createRequest(payload),
        onSuccess: () => {
            // Invalidate request history to refetch
            queryClient.invalidateQueries({ queryKey: credentialRequestsKeys.lists() });
        },
    });
}

/**
 * Hook to create a dynamic credential request
 */
export function useCreateDynamicCredentialRequest() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            organizationId,
            credentialTypeId,
            credentialOptionId,
            identityClaims,
            additionalClaims,
        }: {
            organizationId: string;
            credentialTypeId: string;
            credentialOptionId?: string | null;
            identityClaims?: Record<string, unknown>;
            additionalClaims?: Record<string, unknown>;
        }) =>
            credentialRequestsApi.createDynamicRequest(
                organizationId,
                credentialTypeId,
                credentialOptionId,
                identityClaims,
                additionalClaims
            ),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: credentialRequestsKeys.lists() });
        },
    });
}

/**
 * Hook to get the request catalog
 */
export function useRequestCatalog(params?: { organization_type?: string; organization_id?: string }) {
    return useQuery({
        queryKey: credentialRequestsKeys.catalogWithParams(params),
        queryFn: () => credentialRequestsApi.getRequestCatalog(params),
        staleTime: 10 * 60 * 1000, // 10 minutes
    });
}

/**
 * Hook to list organization types
 */
export function useOrganizationTypes() {
    return useQuery({
        queryKey: credentialRequestsKeys.organizationTypes(),
        queryFn: () => credentialRequestsApi.listOrganizationTypes(),
        staleTime: 15 * 60 * 1000, // 15 minutes
    });
}

/**
 * Hook to list organizations by type
 */
export function useOrganizationsByType(organizationTypeId?: string) {
    return useQuery({
        queryKey: credentialRequestsKeys.organizationsByType(organizationTypeId || ''),
        queryFn: () => credentialRequestsApi.listOrganizationsByType(organizationTypeId!),
        enabled: !!organizationTypeId,
        staleTime: 10 * 60 * 1000,
    });
}

/**
 * Hook to list credential types by organization type
 */
export function useCredentialTypesByOrgType(organizationTypeId?: string) {
    return useQuery({
        queryKey: credentialRequestsKeys.credentialTypesByOrgType(organizationTypeId || ''),
        queryFn: () => credentialRequestsApi.listCredentialTypesByOrgType(organizationTypeId!),
        enabled: !!organizationTypeId,
        staleTime: 10 * 60 * 1000,
    });
}

/**
 * Hook to list credential types by organization
 * Gets credential types that are allowed/offered by a specific organization
 */
export function useCredentialTypesByOrganization(organizationId?: string) {
    return useQuery({
        queryKey: ['credentialRequests', 'credentialTypesByOrganization', organizationId || ''],
        queryFn: () => credentialRequestsApi.listCredentialTypesByOrganization(organizationId!),
        enabled: !!organizationId,
        staleTime: 10 * 60 * 1000,
    });
}
