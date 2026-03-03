import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

class StorageService {
  async storeData<T>(key: string, data: T): Promise<void> {
    const serialized = JSON.stringify(data);
    
    if (Platform.OS === 'web') {
      localStorage.setItem(key, serialized);
    } else {
      try {
        await SecureStore.setItemAsync(key, serialized, {
          keychainService: 'com.vcwallet.credentials',
        });
      } catch (error) {
        console.error('Storage error:', error);
      }
    }
  }

  async retrieveData<T>(key: string): Promise<T | null> {
    if (Platform.OS === 'web') {
      const data = localStorage.getItem(key);
      if (!data) return null;
      return JSON.parse(data) as T;
    } else {
      try {
        const data = await SecureStore.getItemAsync(key);
        if (!data) return null;
        return JSON.parse(data) as T;
      } catch (error) {
        console.error('Retrieve error:', error);
        return null;
      }
    }
  }

  async deleteData(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
    } else {
      try {
        await SecureStore.deleteItemAsync(key);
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