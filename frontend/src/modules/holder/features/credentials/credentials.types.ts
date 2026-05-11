export interface HolderCredentialSummary {
    credential_id: string;
    type: string;
    option?: string;
    issued_at: string;
    status: 'active' | 'revoked' | 'expired' | string;
}

export interface HolderCredentialDetail {
    [x: string]: string | undefined;
    credential_id: string;
    claims: Record<string, unknown>;
    rendered_svg?: string;
    template_used?: {
        type?: string;
        option?: string;
        version?: string;
    };
    issued_at: string;
    status: 'active' | 'revoked' | 'expired' | string;
}

export interface HolderCredentialRender {
    credential_id: string;
    svg: string;
}

export interface HolderCredentialRequestPayload {
    organization_id: string;
    credential_type_id: string;
    credential_option_id?: string | null;
    submission_method?: 'holder' | 'form';
    additional_claims: Record<string, unknown>;
}

export interface HolderRequestCatalogOption {
    id: string;
    name: string;
    code?: string;
    display_order?: number;
}

export interface HolderRequestCatalogCredentialType {
    id: string;
    name: string;
    description?: string;
    format?: string;
    allowed_organization_type?: string;
    issuing_organization_id?: string;
    options?: HolderRequestCatalogOption[];
}

export interface HolderRequestCatalogOrganization {
    id: string;
    name: string;
    organization_did?: string;
    credential_types?: HolderRequestCatalogCredentialType[];
}

export interface HolderRequestCatalogOrganizationType {
    id: string;
    name: string;
    description?: string;
    organizations?: HolderRequestCatalogOrganization[];
}

export interface HolderRequestCatalogResponse {
    organization_types: HolderRequestCatalogOrganizationType[];
    credential_types: HolderRequestCatalogCredentialType[];
}

export interface OrganizationType {
    id: string;
    name: string;
    description?: string;
}

export interface OrganizationSummary {
    id: string;
    name: string;
    organization_type?: string;
    did?: string;
}

export interface CredentialType {
    id: string;
    name: string;
    schema_json?: any;
}

export interface CredentialSchema {
    id: string;
    type_id: string;
    option_id?: string;
    fields: any[];
}

export type CredentialStatus = 'active' | 'revoked' | 'expired' | string;

export interface CredentialFilter {
  status?: CredentialStatus[];
  issuer?: string;
  type?: string;
  searchTerm?: string;
}
