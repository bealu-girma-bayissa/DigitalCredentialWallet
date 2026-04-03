import { useState, useCallback, useEffect } from 'react';
import { credentialService } from '@/src/services/credentials';
import { CredentialType, CredentialOption, CredentialSchema } from '@/src/types/credential';
import { Alert } from 'react-native';
import { authService } from '@/src/services/auth';

/**
 * Advanced Controller for the Digital Credential Issuance Flow.
 * 
 * Features:
 * 1. Step-based state management (Select -> Pre-fill -> Confirm).
 * 2. Identity Pre-fill logic integration.
 * 3. Validation and Request Preview logic.
 */
export function useIssuance() {
    const [isLoading, setIsLoading] = useState(false);
    const [organizationTypes, setOrganizationTypes] = useState<Array<{ id: string; name: string }>>([]);
    const [organizations, setOrganizations] = useState<Array<{ id: string; name: string }>>([]);
    const [selectedOrganizationTypeId, setSelectedOrganizationTypeId] = useState<string | null>(null);
    const [selectedOrganizationId, setSelectedOrganizationId] = useState<string | null>(null);
    const [types, setTypes] = useState<CredentialType[]>([]);
    const [options, setOptions] = useState<CredentialOption[]>([]);
    const [selectedType, setSelectedType] = useState<CredentialType | null>(null);
    const [selectedOption, setSelectedOption] = useState<CredentialOption | null>(null);
    const [schema, setSchema] = useState<CredentialSchema | null>(null);
    const [prefilledData, setPrefilledData] = useState<Record<string, any>>({});
    const [additionalClaims, setAdditionalClaims] = useState<Record<string, any>>({});
    const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
    const [error, setError] = useState<string | null>(null);

    /**
     * Step 1: Load Categories.
     */
    const loadTypes = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [orgTypeData, typeData] = await Promise.all([
                credentialService.listOrganizationTypes(),
                credentialService.getCredentialTypes(),
            ]);

            const mappedOrgTypes = (Array.isArray(orgTypeData) ? orgTypeData : []).map((item: any) => ({
                id: String(item.id),
                name: String(item.name || item.title || item.id),
            }));

            setOrganizationTypes(mappedOrgTypes);
            setTypes(typeData);

            // AUTO-SELECT Category: If types exist, pick the first one
            if (typeData.length > 0) {
                const firstType = typeData[0];
                setSelectedType(firstType);
                const resolvedOptions = (firstType as any)?.options;
                setOptions(Array.isArray(resolvedOptions) ? resolvedOptions : []);
            }

            // AUTO-SELECT Sector: If sectors exist, pick the first one and load its organizations
            if (mappedOrgTypes.length > 0) {
                const firstOrgType = mappedOrgTypes[0];
                loadOrganizations(firstOrgType.id);
            }
        } catch (err) {
            setError('Failed to load credential types.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    /**
     * Step 2: Fetch Identity Data and Schema.
     */
    const initiateRequest = useCallback(async (typeId: string, optionId?: string) => {
        setIsLoading(true);
        setError(null);
        try {
            // 1. Fetch schema
            const activeSchema = await credentialService.getActiveSchema(typeId, optionId);
            setSchema(activeSchema);

            // 2. Fetch pre-filled identity from module
            const identity = await credentialService.getPrefilledData();
            setPrefilledData(identity);
            
            // 3. Initialize additional claims with empty values for remaining schema fields
            const initialClaims: Record<string, any> = {};
            activeSchema.fields.forEach(f => {
                if (!f.is_prefilled) initialClaims[f.name] = '';
            });
            setAdditionalClaims(initialClaims);

            setCurrentStep(2);
        } catch (err) {
            setError('Initialization failed. Check connection.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const loadOrganizations = useCallback(async (organizationTypeId: string) => {
        setIsLoading(true);
        try {
            const response = await credentialService.listOrganizations(organizationTypeId);
            const mappedOrgs = (Array.isArray(response) ? response : []).map((item: any) => ({
                id: String(item.id),
                name: String(item.name || item.title || item.id),
            }));

            setOrganizations(mappedOrgs);
            setSelectedOrganizationTypeId(organizationTypeId);
            
            // AUTO-SELECT Org: If organizations exist, pick the first one
            if (mappedOrgs.length > 0) {
                setSelectedOrganizationId(mappedOrgs[0].id);
            } else {
                setSelectedOrganizationId(null);
            }
        } catch (err) {
            setError('Failed to load organizations for the selected sector.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const selectType = useCallback((type: CredentialType | null) => {
        setSelectedType(type);
        setSelectedOption(null);
        const resolvedOptions = (type as any)?.options;
        setOptions(Array.isArray(resolvedOptions) ? resolvedOptions : []);
    }, []);

    /**
     * Final Submission: Combine Pre-filled + Extra data.
     */
    const submitRequest = async () => {
        if (!selectedType || !selectedOrganizationId) return false;
        
        setIsLoading(true);
        setError(null);
        try {
            // Merge claims
            const finalClaims = { ...prefilledData, ...additionalClaims };
            const fin = await authService.getFin();
            const identifier: Record<string, string> = fin ? { national_id: fin } : {};

            await credentialService.requestCredential({
                organizationId: selectedOrganizationId,
                typeId: selectedType.id,
                optionId: selectedOption?.id,
                identifier,
                data: finalClaims,
            });
            
            Alert.alert('Success', 'Credential request submitted to the issuer.');
            return true;
        } catch (err: any) {
            setError(err.message || 'Issuance failed.');
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    /**
     * Immediate Submission: bypassing UI steps by dynamically fetching prefilled data and submitting.
     */
    const submitImmediateRequest = async () => {
        if (!selectedType || !selectedOrganizationId) return false;
        
        setIsLoading(true);
        setError(null);
        try {
            const identity = await credentialService.getPrefilledData();
            const finalClaims = { ...identity };
            const fin = await authService.getFin();
            const identifier: Record<string, string> = fin ? { national_id: fin } : {};

            await credentialService.requestCredential({
                organizationId: selectedOrganizationId,
                typeId: selectedType.id,
                optionId: selectedOption?.id,
                identifier,
                data: finalClaims,
            });
            
            Alert.alert('Success', 'Credential request submitted to the issuer.');
            return true;
        } catch (err: any) {
            setError(err.message || 'Issuance failed.');
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    const reset = () => {
        setOrganizationTypes([]);
        setOrganizations([]);
        setSelectedOrganizationTypeId(null);
        setSelectedOrganizationId(null);
        setSelectedType(null);
        setSelectedOption(null);
        setOptions([]);
        setSchema(null);
        setPrefilledData({});
        setAdditionalClaims({});
        setCurrentStep(1);
        setError(null);
    };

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
        schema,
        prefilledData,
        additionalClaims,
        currentStep,
        error,
        loadTypes,
        loadOrganizations,
        setSelectedOrganizationTypeId,
        setSelectedType: selectType,
        setSelectedOption,
        setAdditionalClaims,
        initiateRequest,
        submitRequest,
        submitImmediateRequest,
        reset,
        setCurrentStep
    };
}
