/**
 * Credential Requests Types
 * 
 * Types for managing credential requests from issuers
 */

export interface CredentialRequestPayload {
    organization_type?: string;
    organization_id: string;
    credential_type_id: string;
    credential_option_id?: string | null;
    submission_method?: 'holder' | 'form';
    identity_claims?: Record<string, unknown>;
    additional_claims?: Record<string, unknown>;
}

export interface CredentialRequestResponse {
    request_id: string;
    status: string;
    created_at: string;
    updated_at?: string;
}

export interface CredentialRequestHistory {
    [x: string]: any;
    id: string;
    holder: string;
    holder_email: string;
    organization: string;
    organization_name?: string;
    credential_type: string;
    credential_type_name?: string;
    credential_option?: string | null;
    credential_option_name?: string | null;
    credential: string | null;
    identity_claims?: Record<string, unknown>;
    additional_claims?: Record<string, unknown>;
    status: string;
    created_at: string;
    updated_at?: string;
}

export interface CredentialRequestDetail {
    id: string;
    holder: string;
    holder_email: string;
    organization: string;
    organization_name: string;
    credential_type: string;
    credential_type_name: string;
    request_data: {
        identity_claims: Record<string, unknown>;
        additional_claims: Record<string, unknown>;
        credential_option: string | null;
        credential_option_name: string | null;
        credential: string | null;
    };
    status: string;
    created_at: string;
    updated_at: string;
}

export interface RequestCatalogOption {
    id: string;
    name: string;
    code?: string;
    display_order?: number;
}

export interface RequestCatalogCredentialType {
    id: string;
    name: string;
    description?: string;
    format?: string;
    allowed_organization_type?: string;
    issuing_organization_id?: string;
    options?: RequestCatalogOption[];
}

export interface RequestCatalogOrganization {
    id: string;
    name: string;
    organization_did?: string;
    credential_types?: RequestCatalogCredentialType[];
}

export interface RequestCatalogOrganizationType {
    id: string;
    name: string;
    description?: string;
    organizations?: RequestCatalogOrganization[];
}

export interface RequestCatalogResponse {
    organization_types: RequestCatalogOrganizationType[];
    credential_types: RequestCatalogCredentialType[];
}
