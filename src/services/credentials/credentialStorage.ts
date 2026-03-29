import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { DecentralizedCredential } from '@/src/types/credential';
import { ICredentialStorage } from './types';

/**
 * Handles persistent, encrypted local storage for decentralized credentials.
 * Uses expo-secure-store for hardware-backed encryption at rest.
 * 
 * DESIGN RATIONALE: 
 * We store an index of all credential IDs to allow fast listing without 
 * fetching/decrypting every full JWT-containing object every time.
 */
export class CredentialStorage implements ICredentialStorage {
    private readonly STORAGE_PATH = 'vault_credentials';
    private readonly INDEX_KEY = 'vault_credentials_index';
    
    // Removing authenticationPrompt to avoid crashes on environments without biometrics
    private readonly SECURE_OPTIONS: SecureStore.SecureStoreOptions = {
        keychainService: 'com.vcwallet.vault',
    };

    /**
     * Persists a credential locally.
     * The ID is added to an index for efficient retrieval.
     */
    async saveCredential(credential: DecentralizedCredential): Promise<void> {
        try {
            const key = `${this.STORAGE_PATH}_${credential.id}`;
            const data = JSON.stringify(credential);

            if (Platform.OS === 'web') {
                localStorage.setItem(key, data);
            } else {
                await SecureStore.setItemAsync(key, data, this.SECURE_OPTIONS);
            }
            
            // 2. Update the local index for fast discovery
            await this.updateIndex(credential.id, 'ADD');
        } catch (error) {
            console.error('CredentialStorage: Save failed:', error);
            throw new Error('Could not store credential securely on this device.');
        }
    }

    /**
     * Retrieves all locally stored credentials.
     * This is an offline-first operation.
     */
    async getCredentials(): Promise<DecentralizedCredential[]> {
        try {
            const index = await this.getIndex();
            const credentials: DecentralizedCredential[] = [];
            
            for (const id of index) {
                const cred = await this.getCredential(id);
                if (cred) credentials.push(cred);
            }
            
            return credentials.sort((a, b) => 
                new Date(b.received_at).getTime() - new Date(a.received_at).getTime()
            );
        } catch (error) {
            console.error('CredentialStorage: Get all failed:', error);
            return [];
        }
    }

    /**
     * Fetches a single credential by ID from secure storage.
     */
    async getCredential(id: string): Promise<DecentralizedCredential | null> {
        try {
            const key = `${this.STORAGE_PATH}_${id}`;
            let data: string | null = null;
            
            if (Platform.OS === 'web') {
                data = localStorage.getItem(key);
            } else {
                data = await SecureStore.getItemAsync(key, this.SECURE_OPTIONS);
            }
            
            if (!data) return null;
            return JSON.parse(data) as DecentralizedCredential;
        } catch (error) {
            console.error(`CredentialStorage: Get ${id} failed:`, error);
            return null;
        }
    }

    /**
     * Deletes a credential and removes it from the index.
     */
    async deleteCredential(id: string): Promise<void> {
        try {
            const key = `${this.STORAGE_PATH}_${id}`;
            if (Platform.OS === 'web') {
                localStorage.removeItem(key);
            } else {
                await SecureStore.deleteItemAsync(key, this.SECURE_OPTIONS);
            }
            await this.updateIndex(id, 'REMOVE');
        } catch (error) {
            console.error(`CredentialStorage: Delete ${id} failed:`, error);
        }
    }

    // --- Private Helpers ---

    private async getIndex(): Promise<string[]> {
        let raw: string | null = null;
        if (Platform.OS === 'web') {
            raw = localStorage.getItem(this.INDEX_KEY);
        } else {
            raw = await SecureStore.getItemAsync(this.INDEX_KEY, this.SECURE_OPTIONS);
        }
        return raw ? JSON.parse(raw) : [];
    }

    private async updateIndex(id: string, action: 'ADD' | 'REMOVE'): Promise<void> {
        const index = await this.getIndex();
        let updatedIndex: string[];
        
        if (action === 'ADD') {
            updatedIndex = Array.from(new Set([...index, id]));
        } else {
            updatedIndex = index.filter(i => i !== id);
        }
        
        if (Platform.OS === 'web') {
            localStorage.setItem(this.INDEX_KEY, JSON.stringify(updatedIndex));
        } else {
            await SecureStore.setItemAsync(this.INDEX_KEY, JSON.stringify(updatedIndex), this.SECURE_OPTIONS);
        }
    }
}
