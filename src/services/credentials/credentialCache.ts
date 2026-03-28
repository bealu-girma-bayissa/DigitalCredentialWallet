import type { Credential, CredentialStatus } from '../api/types';
import { storageService } from '../storageService';

export const cacheCredentials = async (credentials: Credential[]): Promise<void> => {
    try {
        await storageService.storeData('cached_credentials', credentials);
    } catch (error) {
        console.error('Failed to cache credentials:', error);
    }
};

export const getCachedCredentials = async (status?: CredentialStatus): Promise<Credential[]> => {
    try {
        let credentials = await storageService.retrieveData<Credential[]>('cached_credentials') || [];
        if (status) credentials = credentials.filter((c) => c.status === status);
        return credentials;
    } catch (error) {
        console.error('Failed to get cached credentials:', error);
        return [];
    }
};
