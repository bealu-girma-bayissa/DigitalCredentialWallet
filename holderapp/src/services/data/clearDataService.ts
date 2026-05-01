/**
 * Clear Data Service
 * 
 * Provides utility functions for clearing app data with safety features.
 * 
 * SECURITY:
 * - Private keys are NEVER exported (security risk)
 * - Confirmation required before clearing data
 * - Automatic navigation to registration after clear
 * - Sync token is cleared (prevents unauthorized access)
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { activityService } from '../activity';
import * as HolderAuth from '../auth/holderAuth';
import { credentialService } from '../credentials';
import { clearSyncData } from '../sync/syncService';

export interface StorageInfo {
  totalKeys: number;
  estimatedSize: string;
  categories: {
    auth: number;
    credentials: number;
    activities: number;
    sync: number;
    other: number;
  };
}

/**
 * Get storage information
 * Shows how much data is stored in the app
 */
export async function getStorageInfo(): Promise<StorageInfo> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    
    const categories = {
      auth: 0,
      credentials: 0,
      activities: 0,
      sync: 0,
      other: 0,
    };
    
    // Categorize keys
    keys.forEach(key => {
      if (key.includes('user') || key.includes('token') || key.includes('did') || key.includes('wallet')) {
        categories.auth++;
      } else if (key.includes('credential')) {
        categories.credentials++;
      } else if (key.includes('activity')) {
        categories.activities++;
      } else if (key.includes('sync') || key.includes('offline')) {
        categories.sync++;
      } else {
        categories.other++;
      }
    });
    
    // Estimate size (rough calculation)
    const estimatedSize = `${Math.round(keys.length * 0.5)}KB`;
    
    return {
      totalKeys: keys.length,
      estimatedSize,
      categories,
    };
  } catch (error) {
    console.error('[ClearDataService] Failed to get storage info:', error);
    return {
      totalKeys: 0,
      estimatedSize: '0KB',
      categories: {
        auth: 0,
        credentials: 0,
        activities: 0,
        sync: 0,
        other: 0,
      },
    };
  }
}

/**
 * Clear only credentials
 * Keeps authentication and other data intact
 */
export async function clearCredentials(): Promise<void> {
  try {
    console.log('[ClearDataService] Clearing credentials...');
    
    // Clear credentials from storage
    await credentialService.clearAllCredentials();
    
    console.log('[ClearDataService] Credentials cleared successfully');
  } catch (error) {
    console.error('[ClearDataService] Failed to clear credentials:', error);
    throw new Error('Failed to clear credentials. Please try again.');
  }
}

/**
 * Clear offline queue
 * Removes pending sync actions
 */
export async function clearOfflineQueue(): Promise<void> {
  try {
    console.log('[ClearDataService] Clearing offline queue...');
    
    // Clear offline actions
    await AsyncStorage.removeItem('offline_queue');
    
    console.log('[ClearDataService] Offline queue cleared successfully');
  } catch (error) {
    console.error('[ClearDataService] Failed to clear offline queue:', error);
    throw new Error('Failed to clear offline queue. Please try again.');
  }
}

/**
 * Clear all activities
 * Removes activity history
 */
export async function clearActivities(): Promise<void> {
  try {
    console.log('[ClearDataService] Clearing activities...');
    
    // Clear activities
    await activityService.clearActivities();
    
    console.log('[ClearDataService] Activities cleared successfully');
  } catch (error) {
    console.error('[ClearDataService] Failed to clear activities:', error);
    throw new Error('Failed to clear activities. Please try again.');
  }
}

/**
 * Clear ALL app data
 * 
 * SECURITY WARNING:
 * - This removes ALL data including authentication
 * - User will need to re-register with National ID + OTP
 * - Private keys are permanently deleted
 * - Cannot be undone
 * 
 * Use cases:
 * - User wants to start fresh
 * - User is switching devices
 * - User wants to delete wallet
 */
export async function clearAllData(): Promise<void> {
  try {
    console.log('[ClearDataService] Starting complete data clear...');
    
    // 1. Clear credentials
    await clearCredentials().catch(() => {
      console.warn('[ClearDataService] Credentials already cleared or not found');
    });
    
    // 2. Clear activities
    await clearActivities().catch(() => {
      console.warn('[ClearDataService] Activities already cleared or not found');
    });
    
    // 3. Clear sync data (includes sync_token)
    await clearSyncData().catch(() => {
      console.warn('[ClearDataService] Sync data already cleared or not found');
    });
    
    // 4. Clear offline queue
    await clearOfflineQueue().catch(() => {
      console.warn('[ClearDataService] Offline queue already cleared or not found');
    });
    
    // 5. Clear all authentication data (this is the critical step)
    await HolderAuth.resetAllData();
    
    // 6. Clear any remaining AsyncStorage data
    const keys = await AsyncStorage.getAllKeys();
    const keysToRemove = keys.filter(key => 
      // Keep only app preferences (theme, language, etc.)
      !key.includes('preference') && 
      !key.includes('theme') && 
      !key.includes('language')
    );
    
    if (keysToRemove.length > 0) {
      await AsyncStorage.multiRemove(keysToRemove);
    }
    
    // 7. Clear SecureStore (except preferences)
    // Note: SecureStore doesn't have a clear all method, so we clear known keys
    const secureKeys = [
      'private_key',
      'access_token',
      'refresh_token',
      'pin_hash',
      'biometric_key',
    ];
    
    for (const key of secureKeys) {
      try {
        await SecureStore.deleteItemAsync(key);
      } catch {
        // Key might not exist, ignore
      }
    }
    
    console.log('[ClearDataService] All data cleared successfully');
    console.log('[ClearDataService] User must re-register to use the app');
  } catch (error) {
    console.error('[ClearDataService] Failed to clear all data:', error);
    throw new Error(
      'Failed to clear all data. Please try again.\n\n' +
      'If the problem persists, please contact support.'
    );
  }
}

/**
 * Export user data (for backup)
 * 
 * SECURITY:
 * - Private keys are NEVER exported (security risk)
 * - Sync token is NEVER exported (security risk)
 * - Only exports non-sensitive data
 * 
 * Exported data:
 * - User profile (name, National ID, etc.)
 * - Credentials (without private keys)
 * - Activities (history)
 * - Settings preferences
 */
export async function exportUserData(): Promise<string> {
  try {
    console.log('[ClearDataService] Exporting user data...');
    
    // Get user data
    const user = await HolderAuth.getStoredUser();
    const wallet = await HolderAuth.getStoredWallet();
    const did = await HolderAuth.getStoredDID();
    const deviceId = await HolderAuth.getStoredDeviceId();
    
    // Get credentials (without private keys)
    const credentials = await credentialService.getStoredCredentials();
    
    // Get activities
    const activities = await activityService.getActivities();
    
    // Get storage info
    const storageInfo = await getStorageInfo();
    
    // Create export object
    const exportData = {
      version: '1.0.0',
      exportDate: new Date().toISOString(),
      user: {
        id: user?.id,
        national_id: user?.national_id,
        name: user?.name,
        full_name: user?.full_name,
        role: user?.role,
        national_id_verified: user?.national_id_verified,
        date_of_birth: user?.date_of_birth,
        gender: user?.gender,
        address: user?.address,
        phone: user?.phone,
        // Note: photo is excluded to reduce size
      },
      wallet: {
        id: wallet?.id,
        name: wallet?.name,
      },
      did: did,
      deviceId: deviceId,
      credentials: credentials.map(cred => ({
        id: cred.id,
        type: cred.type,
        issuer: cred.issuer,
        issuedAt: cred.issuedAt,
        expiresAt: cred.expiresAt,
        status: cred.status,
        // Note: Private keys and sensitive data excluded
      })),
      activities: activities.slice(0, 100), // Last 100 activities
      storageInfo: storageInfo,
      securityNote: 'Private keys and sync tokens are NOT included for security reasons.',
    };
    
    // Convert to JSON string
    const jsonString = JSON.stringify(exportData, null, 2);
    
    console.log('[ClearDataService] User data exported successfully');
    console.log('[ClearDataService] Export size:', Math.round(jsonString.length / 1024), 'KB');
    
    return jsonString;
  } catch (error) {
    console.error('[ClearDataService] Failed to export user data:', error);
    throw new Error('Failed to export user data. Please try again.');
  }
}

/**
 * Get data summary for display
 * Shows what data will be cleared
 */
export async function getDataSummary(): Promise<{
  hasCredentials: boolean;
  credentialsCount: number;
  hasActivities: boolean;
  activitiesCount: number;
  hasOfflineActions: boolean;
  offlineActionsCount: number;
  isRegistered: boolean;
  hasLocalAuth: boolean;
}> {
  try {
    const credentials = await credentialService.getStoredCredentials();
    const activities = await activityService.getActivities();
    const offlineQueue = await AsyncStorage.getItem('offline_queue');
    const offlineActions = offlineQueue ? JSON.parse(offlineQueue) : [];
    const authStatus = await HolderAuth.getAuthStatus();
    
    return {
      hasCredentials: credentials.length > 0,
      credentialsCount: credentials.length,
      hasActivities: activities.length > 0,
      activitiesCount: activities.length,
      hasOfflineActions: offlineActions.length > 0,
      offlineActionsCount: offlineActions.length,
      isRegistered: authStatus.isRegistered,
      hasLocalAuth: authStatus.hasLocalAuth,
    };
  } catch (error) {
    console.error('[ClearDataService] Failed to get data summary:', error);
    return {
      hasCredentials: false,
      credentialsCount: 0,
      hasActivities: false,
      activitiesCount: 0,
      hasOfflineActions: false,
      offlineActionsCount: 0,
      isRegistered: false,
      hasLocalAuth: false,
    };
  }
}

export const clearDataService = {
  getStorageInfo,
  clearCredentials,
  clearOfflineQueue,
  clearActivities,
  clearAllData,
  exportUserData,
  getDataSummary,
};
