/**
 * Sync Service
 *
 * Handles offline-first data synchronization with the backend.
 * Manages offline action queue and syncs when online.
 *
 * SECURITY: Sync Token Authentication
 * ====================================
 * - Each holder has a unique sync_token generated during registration
 * - Sync token is sent with every sync request to authenticate the holder
 * - Backend validates sync_token and returns ONLY that holder's data
 * - Ensures data isolation: one holder cannot access another holder's data
 * - Only security/admin roles can access multiple holders' data (via separate JWT auth)
 *
 * Token Storage:
 * - Mobile: AsyncStorage (plaintext, device-encrypted by OS)
 * - Backend: Database (hashed with salt)
 *
 * Token Lifecycle:
 * - Created: During registration
 * - Rotated: Backend can issue new_sync_token in response
 * - Revoked: On account deletion or security incident
 *
 * IMPORTANT: Never log or expose sync_token in error messages or UI
 *
 * DATA ISOLATION:
 * - Credentials are stored with user-specific keys (FIN-based)
 * - Sync endpoint filters by sync_token holder
 * - Backend ensures holder can only access their own data
 * - One holder CANNOT access another holder's credentials
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi, SyncRequest, SyncResponse } from '../auth/authApi';
import { notificationService } from '../notifications/notificationService';

const SYNC_TOKEN_KEY = 'sync_token';
const LAST_SYNC_KEY = 'last_sync_timestamp';
const OFFLINE_QUEUE_KEY = 'offline_queue';
const SYNC_ERRORS_KEY = 'sync_errors';

export interface OfflineAction {
  id: string;
  type: string;
  data: any;
  timestamp: string;
  retryCount?: number; // Track retry attempts
}

/**
 * Sync data with the server.
 * Sends offline actions and receives updates.
 * 
 * SECURITY: This function sends the holder's sync_token to authenticate
 * and retrieve only their data. The backend validates the token and
 * ensures data isolation between holders.
 * 
 * @returns Promise<SyncResponse> - Sync result with updates
 * @throws Error if sync_token is not available or invalid
 */
export async function syncData(): Promise<SyncResponse> {
  try {
    const syncToken = await getSyncToken();

    // Security check: Ensure sync_token exists and is valid format
    if (!syncToken) {
      throw new Error('Unable to sync data. Please try logging in again.');
    }

    if (syncToken.length < 10) {
      throw new Error('Unable to sync data. Please try logging in again.');
    }

    const lastSync = await getLastSyncTimestamp();
    const offlineActions = await getOfflineActions();

    const request: SyncRequest = {
      sync_token: syncToken,
      last_sync_timestamp: lastSync,
      offline_actions: offlineActions,
    };

    console.log('[Sync] Starting sync...', {
      lastSync,
      actionsCount: offlineActions.length,
      // SECURITY: Never log sync_token
    });

    const response = await authApi.syncData(request);

    // Update sync token if server provided a new one (token rotation)
    if (response.new_sync_token) {
      console.log('[Sync] Rotating sync token (security enhancement)');
      await saveSyncToken(response.new_sync_token);
    }

    // Clear processed actions
    await clearProcessedActions(response.processed_actions.map(a => a.action_id));

    // Save new sync timestamp
    await saveLastSyncTimestamp(response.sync_timestamp);

    // Process updates - check for new credentials and send notifications
    if (response.updates && response.updates.new_credentials) {
      const newCreds = response.updates.new_credentials;
      if (newCreds.length > 0) {
        console.log(`[Sync] ${newCreds.length} new credentials received`);
        // Send notification for new credentials
        notificationService.notifySyncComplete(newCreds.length).catch(() => {});
      }
    }

    console.log('[Sync] Completed successfully', {
      processedActions: response.processed_actions.length,
      updates: response.updates,
    });

    return response;
  } catch (error) {
    console.error('[Sync] Failed:', error);
    throw error;
  }
}

/**
 * Add an action to the offline queue.
 * These actions will be synced when online.
 *
 * @param type - Action type (e.g., 'profile_update', 'credential_request')
 * @param data - Action data
 */
export async function addOfflineAction(type: string, data: any): Promise<void> {
  const action: OfflineAction = {
    id: `action-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    data,
    timestamp: new Date().toISOString(),
    retryCount: 0,
  };

  const queue = await getOfflineActions();
  queue.push(action);

  await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));

  console.log('[Sync] Added offline action:', action.type, action.id);
}

/**
 * Get all pending offline actions.
 */
export async function getOfflineActions(): Promise<OfflineAction[]> {
  const queueJson = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
  return queueJson ? JSON.parse(queueJson) : [];
}

/**
 * Clear processed actions from the queue.
 */
async function clearProcessedActions(processedIds: string[]): Promise<void> {
  const queue = await getOfflineActions();
  const remaining = queue.filter(action => !processedIds.includes(action.id));

  await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remaining));

  console.log('[Sync] Cleared processed actions:', processedIds.length);
}

/**
 * Record a sync error for user notification
 */
async function recordSyncError(errorMsg: string): Promise<void> {
  const errors = await getSyncErrors();
  errors.push({
    message: errorMsg,
    timestamp: new Date().toISOString(),
    resolved: false,
  });
  // Keep only last 20 errors
  if (errors.length > 20) errors.shift();
  await AsyncStorage.setItem(SYNC_ERRORS_KEY, JSON.stringify(errors));
}

/**
 * Get stored sync errors
 */
export async function getSyncErrors(): Promise<Array<{ message: string; timestamp: string; resolved: boolean }>> {
  const errorsJson = await AsyncStorage.getItem(SYNC_ERRORS_KEY);
  return errorsJson ? JSON.parse(errorsJson) : [];
}

/**
 * Clear all sync errors
 */
export async function clearSyncErrors(): Promise<void> {
  await AsyncStorage.removeItem(SYNC_ERRORS_KEY);
}

/**
 * Save sync token.
 * 
 * SECURITY: Stores the holder's unique sync_token locally.
 * This token authenticates the holder and ensures data isolation.
 * 
 * @param token - The sync_token received from backend
 */
export async function saveSyncToken(token: string): Promise<void> {
  if (!token || token.length < 10) {
    throw new Error('Invalid sync token - cannot save');
  }
  await AsyncStorage.setItem(SYNC_TOKEN_KEY, token);
  console.log('[Sync] Sync token saved securely');
}

/**
 * Get sync token.
 * 
 * SECURITY: Retrieves the holder's sync_token for authentication.
 * This token should never be logged or exposed in UI.
 * 
 * @returns The sync_token or null if not available
 */
export async function getSyncToken(): Promise<string | null> {
  return await AsyncStorage.getItem(SYNC_TOKEN_KEY);
}

/**
 * Save last sync timestamp.
 */
async function saveLastSyncTimestamp(timestamp: string): Promise<void> {
  await AsyncStorage.setItem(LAST_SYNC_KEY, timestamp);
}

/**
 * Get last sync timestamp.
 */
async function getLastSyncTimestamp(): Promise<string | undefined> {
  const timestamp = await AsyncStorage.getItem(LAST_SYNC_KEY);
  return timestamp || undefined;
}

/**
 * Check if there are pending offline actions.
 */
export async function hasPendingActions(): Promise<boolean> {
  const actions = await getOfflineActions();
  return actions.length > 0;
}

/**
 * Clear all sync data (use during logout or account deletion).
 * 
 * SECURITY: This removes the sync_token and all sync-related data.
 * - On logout: Token is cleared but holder can re-authenticate with PIN
 * - On account deletion: Token is permanently invalidated on backend
 * 
 * After clearing, the holder cannot sync data until they re-register.
 */
export async function clearSyncData(): Promise<void> {
  await AsyncStorage.removeItem(SYNC_TOKEN_KEY);
  await AsyncStorage.removeItem(LAST_SYNC_KEY);
  await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
  console.log('[Sync] Cleared all sync data (security: sync_token removed)');
}
