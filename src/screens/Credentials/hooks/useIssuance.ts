import { credentialService } from '@/src/services/credentials';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

type RequestCatalogOption = {
    id: string;
    name: string;
    code?: string;
    display_order?: number;
};

type RequestCatalogCredentialType = {
    id: string;
    name: string;
    description?: string;
    format?: string;
    allowed_organization_type?: string;
    issuing_organization_id?: string;
    icon?: string;
    options?: RequestCatalogOption[];
};

type RequestCatalogOrganization = {
    id: string;
    name: string;
    organization_did?: string;
    credential_types?: RequestCatalogCredentialType[];
};

type RequestCatalogOrganizationType = {
    id: string;
    name: string;
    description?: string;
    organizations?: RequestCatalogOrganization[];
};

type RequestCatalogResponse = {
    organization_types: RequestCatalogOrganizationType[];
    credential_types: RequestCatalogCredentialType[];
};

const DEFAULT_REQUEST_ERROR = 'We could not submit your request right now. Please try again.';

function getFriendlyRequestError(err: unknown): string {
    if (err && typeof err === 'object') {
        const maybeError = err as {
            status?: number;
            message?: string;
            body?: { detail?: string; errors?: Record<string, string[] | string> };
        };

        if (maybeError.status === 401) {
            return 'Your session expired. Please log in again and retry.';
        }

        if (maybeError.status === 400 && maybeError.body?.errors) {
            const firstError = Object.values(maybeError.body.errors)[0];
            if (Array.isArray(firstError) && firstError.length > 0) return String(firstError[0]);
            if (typeof firstError === 'string' && firstError.trim()) return firstError;
            return 'Some request fields are invalid. Please review your selections and claims.';
        }

        if (maybeError.status === -1) {
            return 'Unable to reach the server. Please check your connection and try again.';
        }

        if (typeof maybeError.body?.detail === 'string' && maybeError.body.detail.trim()) {
            return maybeError.body.detail;
        }

        if (typeof maybeError.message === 'string' && maybeError.message.trim()) {
            if (maybeError.message === 'Request failed') return DEFAULT_REQUEST_ERROR;
            return maybeError.message;
        }
    }

    return DEFAULT_REQUEST_ERROR;
}

export function useIssuance() {
    const [isLoading, setIsLoading] = useState(false);
    const [organizationTypes, setOrganizationTypes] = useState<RequestCatalogOrganizationType[]>([]);
    const [organizations, setOrganizations] = useState<RequestCatalogOrganization[]>([]);
    const [selectedOrganizationTypeId, setSelectedOrganizationTypeId] = useState<string | null>(null);
    const [selectedOrganizationId, setSelectedOrganizationId] = useState<string | null>(null);
    const [types, setTypes] = useState<RequestCatalogCredentialType[]>([]);
    const [options, setOptions] = useState<RequestCatalogOption[]>([]);
    const [selectedType, setSelectedType] = useState<RequestCatalogCredentialType | null>(null);
    const [selectedOption, setSelectedOption] = useState<RequestCatalogOption | null>(null);
    const [additionalClaims, setAdditionalClaims] = useState<Record<string, any>>({});
    const [error, setError] = useState<string | null>(null);

    const resetLowerSelections = useCallback(() => {
        setSelectedOrganizationId(null);
        setTypes([]);
        setSelectedType(null);
        setOptions([]);
        setSelectedOption(null);
    }, []);

    /**
     * Load the request catalog used to drive the dependent selector tree.
     */
    const loadTypes = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const catalog: RequestCatalogResponse = await credentialService.getRequestCatalog();
            setOrganizationTypes(Array.isArray(catalog.organization_types) ? catalog.organization_types : []);
            setOrganizations([]);
            resetLowerSelections();
            setSelectedOrganizationTypeId(null);
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : 'Failed to load request catalog.';
            setError(errorMsg);
            console.error('[useIssuance] Load types error:', err);
        } finally {
            setIsLoading(false);
        }
    }, [resetLowerSelections]);

    /**
     * Load organizations for the selected organization type.
     */
    const loadOrganizations = useCallback(async (organizationTypeId: string) => {
        setIsLoading(true);
        setError(null);
        try {
            const selectedType = organizationTypes.find((item) => item.id === organizationTypeId) || null;
            setSelectedOrganizationTypeId(organizationTypeId);
            setOrganizations(selectedType?.organizations || []);
            resetLowerSelections();
        } catch (err) {
            setError('Failed to load organizations for the selected type.');
        } finally {
            setIsLoading(false);
        }
    }, [organizationTypes, resetLowerSelections]);

    /**
     * Load credential types for the selected organization.
     */
    const loadCredentialTypes = useCallback(async (organizationId: string) => {
        setIsLoading(true);
        setError(null);
        try {
            const selectedOrganization = organizations.find((item) => item.id === organizationId) || null;
            setSelectedOrganizationId(organizationId);
            setTypes(selectedOrganization?.credential_types || []);
            setSelectedType(null);
            setOptions([]);
            setSelectedOption(null);
        } catch (err) {
            setError('Failed to load credential types for the selected organization.');
        } finally {
            setIsLoading(false);
        }
    }, [organizations]);

    const selectType = useCallback((type: RequestCatalogCredentialType | null) => {
        setSelectedType(type);
        setSelectedOption(null);
        setOptions(Array.isArray((type as any)?.options) ? ((type as any).options as RequestCatalogOption[]) : []);
    }, []);

    const submitRequest = async () => {
        if (!selectedType || !selectedOrganizationId) {
            const selectionMessage = 'Please select an organization and credential type before submitting.';
            setError(selectionMessage);
            Alert.alert('Incomplete Request', selectionMessage);
            return false;
        }
        
        setIsLoading(true);
        setError(null);
        try {
            await credentialService.requestCredential({
                organizationId: selectedOrganizationId,
                credentialTypeId: selectedType.id,
                credentialOptionId: selectedOption?.id,
                additionalClaims,
            });
            
            Alert.alert('Request Submitted', 'Your credential request has been sent successfully. You can track its status from your wallet.');
            return true;
        } catch (err: unknown) {
            const friendlyMessage = getFriendlyRequestError(err);
            setError(friendlyMessage);
            Alert.alert('Request Failed', friendlyMessage);
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const submitImmediateRequest = submitRequest;

    const reset = useCallback(() => {
        setOrganizationTypes([]);
        setOrganizations([]);
        setSelectedOrganizationTypeId(null);
        setSelectedOrganizationId(null);
        setSelectedType(null);
        setSelectedOption(null);
        setOptions([]);
        setAdditionalClaims({});
        setError(null);
    }, []);

    return {
        isLoading,
        organizationTypes,
        organizations,
        selectedOrganizationTypeId,
        selectedOrganizationId,
        setSelectedOrganizationId,
        types,
        options,
        selectedType,
        selectedOption,
        additionalClaims,
        error,
        loadTypes,
        loadOrganizations,
        loadCredentialTypes,
        setSelectedOrganizationTypeId,
        setSelectedType: selectType,
        setSelectedOption,
        setAdditionalClaims,
        submitRequest,
        submitImmediateRequest,
        reset,
    };
}
