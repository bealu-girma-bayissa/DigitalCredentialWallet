import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

class StorageService {
    private readonly SECURE_STORE_OPTIONS = {
        keychainService: 'com.vcwallet.credentials',
    } as const;
    
    // SecureStore has a 2048 byte limit per key
    private readonly SECURE_STORE_SIZE_LIMIT = 2048;

    private sanitizeKey(key: string): string {
        return key.replace(/@/g, '_at_').replace(/[^a-zA-Z0-9._-]/g, '_');
    }

    async storeData<T>(key: string, data: T): Promise<void> {
        const sanitizedKey = this.sanitizeKey(key);
        const serialized = JSON.stringify(data);

        if (Platform.OS === 'web') {
            localStorage.setItem(sanitizedKey, serialized);
        } else {
            // Check if data exceeds SecureStore limit
            if (serialized.length > this.SECURE_STORE_SIZE_LIMIT) {
                // Store large data in AsyncStorage instead
                await AsyncStorage.setItem(sanitizedKey, serialized);
            } else {
                try {
                    await SecureStore.setItemAsync(sanitizedKey, serialized, this.SECURE_STORE_OPTIONS);
                } catch (error) {
                    // Fallback to AsyncStorage if SecureStore fails
                    await AsyncStorage.setItem(sanitizedKey, serialized);
                }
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
                // Try SecureStore first
                let data = await SecureStore.getItemAsync(sanitizedKey, this.SECURE_STORE_OPTIONS);
                
                // If not in SecureStore, try AsyncStorage
                if (!data) {
                    data = await AsyncStorage.getItem(sanitizedKey);
                }
                
                if (!data) return null;
                return JSON.parse(data) as T;
            } catch (error) {
                // Silent error handling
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
                // Try to delete from both storages
                await SecureStore.deleteItemAsync(sanitizedKey, this.SECURE_STORE_OPTIONS).catch(() => {});
                await AsyncStorage.removeItem(sanitizedKey);
            } catch (error) {
                // Silent error handling
            }
        }
    }

    async clearAll(): Promise<void> {
        if (Platform.OS === 'web') {
            localStorage.clear();
        } else {
            // Clear AsyncStorage
            await AsyncStorage.clear();
        }
    }
}

export const storageService = new StorageService();
