export type OrganizationTypeOption = {
    id: string;
    name: string;
    description?: string;
};

export type OrganizationOption = {
    id: string;
    name: string;
    organization_type?: string;
    organization_type_name?: string;
};

export type CredentialTypeOption = {
    id: string;
    name: string;
    description?: string;
    allowed_organization_type?: string;
};

export type SchemaField = {
    field_name: string;
    label: string;
    type: 'text' | 'number' | 'date';
    is_required: boolean;
    display_order: number;
};
