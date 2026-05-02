import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { credentialsApi } from './credentials.api';
import type { 
    CredentialStatus, 
    HolderCredentialRequestPayload,
    CredentialFilter
} from './credentials.types';

const CREDENTIALS_QUERY_KEY = ['holder', 'credentials'];
const CATALOG_QUERY_KEY = ['holder', 'catalog'];

export function useListCredentials(status?: CredentialStatus, page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'list', status, page, pageSize],
        queryFn: () => credentialsApi.listCredentials(status, page, pageSize),
        staleTime: 5 * 60 * 1000,
    });
}

// Alias for useListCredentials with filter object support (for compatibility)
// Returns array directly
export function useCredentials(filter?: CredentialFilter) {
    const status = filter?.status ? (Array.isArray(filter.status) ? filter.status[0] : filter.status) : undefined;
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'list', status],
        queryFn: () => credentialsApi.listCredentials(status),
        staleTime: 5 * 60 * 1000,
        select: (data) => data.credentials,
    });
}

export function useCredential(id: string) {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'detail', id],
        queryFn: () => credentialsApi.getCredential(id),
        staleTime: 5 * 60 * 1000,
        enabled: !!id,
    });
}

export function useCredentialById(id: string) {
    return useCredential(id);
}

export function useCredentialDetail(id: string) {
    return useCredential(id);
}

export function useActiveCredentials(page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'active', page, pageSize],
        queryFn: () => credentialsApi.listCredentials('active', page, pageSize),
        staleTime: 5 * 60 * 1000,
        select: (data) => data.credentials,
    });
}

export function useExpiredCredentials(page: number = 1, pageSize: number = 50) {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'expired', page, pageSize],
        queryFn: () => credentialsApi.listCredentials('expired', page, pageSize),
        staleTime: 5 * 60 * 1000,
        select: (data) => data.credentials,
    });
}

export function useCredentialStats() {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'stats'],
        queryFn: () => credentialsApi.getCredentialStats(),
        staleTime: 10 * 60 * 1000,
    });
}

export function useDeleteCredential() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => credentialsApi.deleteCredential(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: CREDENTIALS_QUERY_KEY });
        },
    });
}

export function useArchiveCredential() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => credentialsApi.archiveCredential(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: CREDENTIALS_QUERY_KEY });
        },
    });
}

export function useRestoreCredential() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => credentialsApi.restoreCredential(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: CREDENTIALS_QUERY_KEY });
        },
    });
}

export function useListHolderCredentials() {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'holder-list'],
        queryFn: () => credentialsApi.listHolderCredentials(),
        staleTime: 5 * 60 * 1000,
    });
}

export function useHolderCredential(id: string) {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'holder-detail', id],
        queryFn: () => credentialsApi.getHolderCredential(id),
        staleTime: 5 * 60 * 1000,
        enabled: !!id,
    });
}

export function useHolderCredentialRender(id: string) {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'render', id],
        queryFn: () => credentialsApi.getHolderCredentialRender(id),
        staleTime: 5 * 60 * 1000,
        enabled: !!id,
    });
}

export function useCredentialDisplay(id: string) {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'display', id],
        queryFn: () => credentialsApi.getCredentialDisplay(id),
        staleTime: 5 * 60 * 1000,
        enabled: !!id,
    });
}

export function useCredentialTypes(organizationType?: string) {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'types', organizationType],
        queryFn: () => credentialsApi.listCredentialTypes(organizationType),
        staleTime: 5 * 60 * 1000,
    });
}

export function useCredentialOptions(typeId: string) {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'options', typeId],
        queryFn: () => credentialsApi.getCredentialOptions(typeId),
        staleTime: 5 * 60 * 1000,
        enabled: !!typeId,
    });
}

export function useActiveSchema(typeId: string, optionId?: string) {
    return useQuery({
        queryKey: [...CREDENTIALS_QUERY_KEY, 'schema', typeId, optionId],
        queryFn: () => credentialsApi.getActiveSchema(typeId, optionId),
        staleTime: 5 * 60 * 1000,
        enabled: !!typeId,
    });
}

export function useRequestCatalog(params?: { organization_type?: string; organization_id?: string }) {
    return useQuery({
        queryKey: [...CATALOG_QUERY_KEY, params],
        queryFn: () => credentialsApi.getRequestCatalog(params),
        staleTime: 5 * 60 * 1000,
    });
}

export function useOrganizationTypes() {
    return useQuery({
        queryKey: [...CATALOG_QUERY_KEY, 'org-types'],
        queryFn: () => credentialsApi.listOrganizationTypes(),
        staleTime: 5 * 60 * 1000,
    });
}

export function useOrganizations(organizationTypeId: string) {
    return useQuery({
        queryKey: [...CATALOG_QUERY_KEY, 'orgs', organizationTypeId],
        queryFn: () => credentialsApi.listOrganizations(organizationTypeId),
        enabled: !!organizationTypeId,
        staleTime: 5 * 60 * 1000,
    });
}

export function useCredentialTypesByOrgType(organizationTypeId: string) {
    return useQuery({
        queryKey: [...CATALOG_QUERY_KEY, 'cred-types', organizationTypeId],
        queryFn: () => credentialsApi.listCredentialTypesByOrgType(organizationTypeId),
        enabled: !!organizationTypeId,
        staleTime: 5 * 60 * 1000,
    });
}

export function useCreateHolderCredentialRequest() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload: HolderCredentialRequestPayload) => credentialsApi.createHolderCredentialRequest(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: CREDENTIALS_QUERY_KEY });
        },
    });
}

export function useAcceptOffer() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ offerId, holderDid }: { offerId: string; holderDid: string }) => 
            credentialsApi.acceptOffer(offerId, holderDid),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: CREDENTIALS_QUERY_KEY });
        },
    });
}
