/**
 * Credential Requests Feature
 * 
 * Exports all credential request related APIs, hooks, and types
 */

export { credentialRequestsApi } from './credential-requests.api';

export {
    useListRequestHistory,
    useGetCredentialRequest,
    useCreateCredentialRequest,
    useCreateDynamicCredentialRequest,
    useRequestCatalog,
    useOrganizationTypes,
    useOrganizationsByType,
    useCredentialTypesByOrgType,
    useCredentialTypesByOrganization,
} from './credential-requests.hook';

export type {
    CredentialRequestPayload,
    CredentialRequestResponse,
    CredentialRequestHistory,
    CredentialRequestDetail,
    RequestCatalogOption,
    RequestCatalogCredentialType,
    RequestCatalogOrganization,
    RequestCatalogOrganizationType,
    RequestCatalogResponse,
} from './credential-requests.types';
