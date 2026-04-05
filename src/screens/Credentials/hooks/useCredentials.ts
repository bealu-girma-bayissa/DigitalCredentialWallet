import { useEffect, useState } from 'react';
import type { CredentialRequest, HolderRequestHistoryItem } from '../../../services/api/types';
import { credentialRequestService } from '../../../services/credentialRequest';
import { credentialService } from '../../../services/credentials';
import { DecentralizedCredential } from '@/src/types/credential';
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

    const loadCredentials = async () => {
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
    };

    const loadPendingRequests = async () => {
        try {
            const [requests, history] = await Promise.all([
                credentialRequestService.listRequests(),
                credentialRequestService.listRequestHistory(),
            ]);
            setPendingRequests(Array.isArray(requests) ? requests : []);
            setRequestHistory(Array.isArray(history) ? history : []);
        } catch (error) {
            console.error('Failed to load requests:', error);
            setPendingRequests([]);
            setRequestHistory([]);
        }
    };

    const loadOrganizationTypes = async () => {
        setOrganizationTypesLoading(true);
        try {
            const types = await credentialService.listOrganizationTypes();
            const normalized = (Array.isArray(types) ? types : [])
                .map((item, index) => normalizeOrganizationType(item, index))
                .filter((item): item is OrganizationTypeOption => item !== null);
            setOrganizationTypes(normalized);
        } catch (error) {
            console.error('Failed to load organization types:', error);
            setOrganizationTypes([]);
        } finally {
            setOrganizationTypesLoading(false);
        }
    };

    const loadOrganizations = async (organizationTypeId: string) => {
        setOrganizationsLoading(true);
        try {
            const orgs = await credentialService.listOrganizations(organizationTypeId);
            const normalized = (Array.isArray(orgs) ? orgs : [])
                .map((item, index) => normalizeOrganization(item, index))
                .filter((item): item is OrganizationOption => item !== null);
            setOrganizations(normalized);
        } catch (error) {
            console.error('Failed to load organizations:', error);
            setOrganizations([]);
        } finally {
            setOrganizationsLoading(false);
        }
    };

    const loadCredentialTypes = async (organizationTypeId: string) => {
        setCredentialTypesLoading(true);
        try {
            const types = await credentialService.listCredentialTypes(organizationTypeId);
            const normalized = (Array.isArray(types) ? types : [])
                .map((item, index) => normalizeCredentialType(item, index))
                .filter((item): item is CredentialTypeOption => item !== null);
            setCredentialTypes(normalized);
        } catch (error) {
            console.error('Failed to load credential types:', error);
            setCredentialTypes([]);
        } finally {
            setCredentialTypesLoading(false);
        }
    };

    useEffect(() => {
        loadCredentials();
        loadPendingRequests();
        loadOrganizationTypes();
    }, []);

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
