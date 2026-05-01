import { CredentialTypeOption, OrganizationOption, OrganizationTypeOption } from './types';

export const normalizeOrganizationType = (item: unknown, index: number): OrganizationTypeOption | null => {
    if (typeof item === 'string') return { id: item, name: item };
    if (!item || typeof item !== 'object') return null;
    const record = item as Record<string, unknown>;
    const id = (record.id as string) || (record.uuid as string);
    if (!id) return null;
    return {
        id,
        name: (record.name as string) || (record.title as string) || id || `Type ${index + 1}`,
        description: record.description as string
    };
};

export const normalizeOrganization = (item: unknown, index: number): OrganizationOption | null => {
    if (typeof item === 'string') return { id: item, name: item };
    if (!item || typeof item !== 'object') return null;
    const record = item as Record<string, unknown>;
    const id = (record.id as string) || (record.uuid as string);
    if (!id) return null;
    return {
        id,
        name: (record.name as string) || (record.title as string) || id || `Org ${index + 1}`,
        organization_type: record.organization_type as string,
        organization_type_name: record.organization_type_name as string
    };
};

export const normalizeCredentialType = (item: unknown, index: number): CredentialTypeOption | null => {
    if (typeof item === 'string') return { id: item, name: item };
    if (!item || typeof item !== 'object') return null;
    const record = item as Record<string, unknown>;
    const id = (record.id as string) || (record.credential_type_id as string) || (record.uuid as string);
    if (!id) return null;
    return {
        id,
        name: (record.name as string) || (record.title as string) || (record.credential_type_name as string) || id || `Type ${index + 1}`,
        description: record.description as string,
        allowed_organization_type: record.allowed_organization_type as string
    };
};
