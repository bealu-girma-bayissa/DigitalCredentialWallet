import { DecentralizedCredential } from '@/holderapp/src/types/credential';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import type { CredentialRequest, HolderRequestHistoryItem } from '../../../services/api/types';
import { credentialRequestService } from '../../../services/credentialRequest';
import { credentialService } from '../../../services/credentials';
import { CredentialTypeOption, OrganizationOption, OrganizationTypeOption } from '../types';
import { normalizeCredentialType, normalizeOrganization, normalizeOrganizationType } from '../utils';

export function useCredentials() {
    const [credentials, setCredentials] = useState<DecentralizedCredential[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pendingRequests, setPendingRequests] = useState<CredentialRequest[]>([]);
    const [requestHistory, setRequestHistory] = useState<HolderRequestHistoryItem[]>([]);

    const [organizationTypes, setOrganizationTypes] = useState<OrganizationTypeOption[]>([]);
    const [organizations, setOrganizations] = useState<OrganizationOption[]>([]);
    const [credentialTypes, setCredentialTypes] = useState<CredentialTypeOption[]>([]);

    const [organizationTypesLoading, setOrganizationTypesLoading] = useState(false);
    const [organizationsLoading, setOrganizationsLoading] = useState(false);
    const [credentialTypesLoading, setCredentialTypesLoading] = useState(false);

    const loadCredentials = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await credentialService.getStoredCredentials();
            setCredentials(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to load credentials:', error);
            setCredentials([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const loadPendingRequests = useCallback(async () => {
        try {
            const [requests, history] = await Promise.all([
                credentialRequestService.listRequests(),
                credentialRequestService.listRequestHistory(),
            ]);
            setPendingRequests(Array.isArray(requests) ? requests : []);
            setRequestHistory(Array.isArray(history) ? history : []);
        } catch (error) {
            // These are non-critical background loads for request history
            const message = error instanceof Error ? error.message : 'Unknown error';
            console.debug('[useCredentials] Failed to load requests:', message);
            setPendingRequests([]);
            setRequestHistory([]);
        }
    }, []);

    const loadOrganizationTypes = useCallback(async () => {
        setOrganizationTypesLoading(true);
        try {
            const types = await credentialService.listOrganizationTypes();
            const normalized = (Array.isArray(types) ? types : [])
                .map((item, index) => normalizeOrganizationType(item, index))
                .filter((item): item is OrganizationTypeOption => item !== null);
            setOrganizationTypes(normalized);
        } catch (error) {
            // Background loading - downgrade log level
            const message = error instanceof Error ? error.message : 'Unknown error';
            console.debug('[useCredentials] Failed to load organization types:', message);
            setOrganizationTypes([]);
        } finally {
            setOrganizationTypesLoading(false);
        }
    }, []);

    const loadOrganizations = useCallback(async (organizationTypeId: string) => {
        setOrganizationsLoading(true);
        try {
            const orgs = await credentialService.listOrganizations(organizationTypeId);
            const normalized = (Array.isArray(orgs) ? orgs : [])
                .map((item, index) => normalizeOrganization(item, index))
                .filter((item): item is OrganizationOption => item !== null);
            setOrganizations(normalized);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            console.debug('[useCredentials] Failed to load organizations:', message);
            setOrganizations([]);
        } finally {
            setOrganizationsLoading(false);
        }
    }, []);

    const loadCredentialTypes = useCallback(async (organizationTypeId: string) => {
        setCredentialTypesLoading(true);
        try {
            const types = await credentialService.listCredentialTypes(organizationTypeId);
            const normalized = (Array.isArray(types) ? types : [])
                .map((item, index) => normalizeCredentialType(item, index))
                .filter((item): item is CredentialTypeOption => item !== null);
            setCredentialTypes(normalized);
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            console.debug('[useCredentials] Failed to load credential types:', message);
            setCredentialTypes([]);
        } finally {
            setCredentialTypesLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadCredentials();
        void loadPendingRequests();
        void loadOrganizationTypes();
    }, [loadCredentials, loadPendingRequests, loadOrganizationTypes]);

    useEffect(() => {
        const unsubscribeSync = credentialService.subscribeToWalletSync((event) => {
            if (event.type === 'credentials-updated') {
                void loadCredentials();
            }
        });

        const appStateSub = AppState.addEventListener('change', (state) => {
            if (state === 'active') {
                void credentialService.syncAllFromCloud();
                void loadCredentials();
                void loadPendingRequests();
            }
        });

        return () => {
            unsubscribeSync();
            appStateSub.remove();
        };
    }, [loadCredentials, loadPendingRequests]);

    return {
        credentials,
        isLoading,
        pendingRequests,
        requestHistory,
        organizationTypes,
        organizations,
        credentialTypes,
        organizationTypesLoading,
        organizationsLoading,
        credentialTypesLoading,
        loadCredentials,
        loadPendingRequests,
        loadOrganizations,
        loadCredentialTypes
    };
}
