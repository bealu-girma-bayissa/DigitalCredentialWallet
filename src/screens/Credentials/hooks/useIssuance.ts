import { useState, useCallback, useEffect } from 'react';
import { credentialService } from '@/src/services/credentials';
import { walletService } from '@/src/services/wallet';
import { CredentialType, CredentialOption, CredentialSchema } from '@/src/types/credential';
import { Alert } from 'react-native';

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
    const [types, setTypes] = useState<CredentialType[]>([]);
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
            const data = await credentialService.getCredentialTypes();
            setTypes(data);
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

    /**
     * Final Submission: Combine Pre-filled + Extra data.
     */
    const submitRequest = async () => {
        if (!selectedType) return;
        
        setIsLoading(true);
        setError(null);
        try {
            const wallets = await walletService.listWallets();
            if (!wallets || wallets.length === 0) throw new Error('No active wallet found.');
            const holderDid = wallets[0].primary_did;

            // Merge claims
            const finalClaims = { ...prefilledData, ...additionalClaims };

            await credentialService.requestCredential({
                typeId: selectedType.id,
                optionId: selectedOption?.id,
                additionalClaims: finalClaims,
                holderDid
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
        setSelectedType(null);
        setSelectedOption(null);
        setSchema(null);
        setPrefilledData({});
        setAdditionalClaims({});
        setCurrentStep(1);
        setError(null);
    };

    return {
        isLoading,
        types,
        selectedType,
        selectedOption,
        schema,
        prefilledData,
        additionalClaims,
        currentStep,
        error,
        loadTypes,
        setSelectedType,
        setSelectedOption,
        setAdditionalClaims,
        initiateRequest,
        submitRequest,
        reset,
        setCurrentStep
    };
}
