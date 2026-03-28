import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

class StorageService {
    private readonly SECURE_STORE_OPTIONS = {
        keychainService: 'com.vcwallet.credentials',
    } as const;

    private sanitizeKey(key: string): string {
        return key.replace(/@/g, '_at_').replace(/[^a-zA-Z0-9._-]/g, '_');
    }

    async storeData<T>(key: string, data: T): Promise<void> {
        const sanitizedKey = this.sanitizeKey(key);
        const serialized = JSON.stringify(data);

        if (Platform.OS === 'web') {
            localStorage.setItem(sanitizedKey, serialized);
        } else {
            try {
                await SecureStore.setItemAsync(sanitizedKey, serialized, this.SECURE_STORE_OPTIONS);
            } catch (error) {
                console.error('Storage error:', error);
            }
        }
    }

    async retrieveData<T>(key: string): Promise<T | null> {
        const sanitizedKey = this.sanitizeKey(key);

        if (Platform.OS === 'web') {
            const data = localStorage.getItem(sanitizedKey);
            if (!data) return null;
            return JSON.parse(data) as T;
        } else {
            try {
                const data = await SecureStore.getItemAsync(sanitizedKey, this.SECURE_STORE_OPTIONS);
                if (!data) return null;
                return JSON.parse(data) as T;
            } catch (error) {
                console.error('Retrieve error:', error);
                return null;
            }
        }
    }

    async deleteData(key: string): Promise<void> {
        const sanitizedKey = this.sanitizeKey(key);

        if (Platform.OS === 'web') {
            localStorage.removeItem(sanitizedKey);
        } else {
            try {
                await SecureStore.deleteItemAsync(sanitizedKey, this.SECURE_STORE_OPTIONS);
            } catch (error) {
                console.error('Delete error:', error);
            }
        }
    }

    async clearAll(): Promise<void> {
        if (Platform.OS === 'web') {
            localStorage.clear();
        }
    }
}

export const storageService = new StorageService();
