/**
 * Offline Error Handler
 * 
 * Handles errors that occur when device is offline
 * Provides user-friendly messages and manages offline state
 */

import { toUserFriendlyError } from './userFriendlyErrors';

export interface OfflineErrorHandlerConfig {
  maxRetries: number;
  retryDelayMs: number;
  backoffMultiplier: number;
}

const DEFAULT_CONFIG: OfflineErrorHandlerConfig = {
  maxRetries: 3,
  retryDelayMs: 1000,
  backoffMultiplier: 2,
};

/**
 * Check if error is due to offline/network issue
 */
export function isOfflineError(error: any): boolean {
  const message = String(error?.message || '').toLowerCase();
  return (
    message.includes('network') ||
    message.includes('offline') ||
    message.includes('timeout') ||
    message.includes('econnrefused') ||
    message.includes('enotfound')
  );
}

/**
 * Get user-friendly offline message
 */
export function getOfflineMessage(action: string): string {
  const messages: Record<string, string> = {
    sync: 'Your changes will be saved when you reconnect to the internet.',
    save: 'Your changes will be saved when you reconnect to the internet.',
    fetch: 'Unable to load data. Please check your internet connection.',
    upload: 'Unable to upload. Please check your internet connection.',
    download: 'Unable to download. Please check your internet connection.',
    login: 'Unable to sign in. Please check your internet connection.',
    register: 'Unable to create account. Please check your internet connection.',
  };
  
  return messages[action] || 'Please check your internet connection.';
}

/**
 * Retry operation with exponential backoff
 */
export async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  config: Partial<OfflineErrorHandlerConfig> = {}
): Promise<T> {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  let lastError: any;
  
  for (let attempt = 0; attempt < finalConfig.maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      // Don't retry if not an offline error
      if (!isOfflineError(error)) {
        throw error;
      }
      
      // Don't retry on last attempt
      if (attempt === finalConfig.maxRetries - 1) {
        break;
      }
      
      // Calculate delay with exponential backoff
      const delay = finalConfig.retryDelayMs * Math.pow(finalConfig.backoffMultiplier, attempt);
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError;
}

/**
 * Handle offline operation gracefully
 * Returns cached data if available, otherwise returns null
 */
export async function handleOfflineOperation<T>(
  operation: () => Promise<T>,
  getCachedData: () => T | null,
  shouldShowError: boolean = true
): Promise<T | null> {
  try {
    return await operation();
  } catch (error) {
    if (isOfflineError(error)) {
      // Return cached data if available
      const cached = getCachedData();
      if (cached) {
        return cached;
      }
      
      // If no cached data and should show error
      if (shouldShowError) {
        const friendlyError = toUserFriendlyError(error);
        return null;
      }
    }
    
    throw error;
  }
}

/**
 * Queue operation for later execution when online
 */
export interface QueuedOperation {
  id: string;
  action: string;
  data: any;
  timestamp: number;
  retries: number;
}

export class OfflineOperationQueue {
  private queue: Map<string, QueuedOperation> = new Map();
  private maxQueueSize = 100;

  /**
   * Add operation to queue
   */
  add(operation: QueuedOperation): boolean {
    if (this.queue.size >= this.maxQueueSize) {
      console.warn('Offline queue is full, dropping oldest operation');
      // Remove oldest operation
      const firstKey = this.queue.keys().next().value as string | undefined;
      if (firstKey) {
        this.queue.delete(firstKey);
      }
    }
    
    this.queue.set(operation.id, operation);
    return true;
  }

  /**
   * Get all queued operations
   */
  getAll(): QueuedOperation[] {
    return Array.from(this.queue.values());
  }

  /**
   * Get operations by action type
   */
  getByAction(action: string): QueuedOperation[] {
    return Array.from(this.queue.values()).filter(op => op.action === action);
  }

  /**
   * Remove operation from queue
   */
  remove(id: string): boolean {
    return this.queue.delete(id);
  }

  /**
   * Clear all queued operations
   */
  clear(): void {
    this.queue.clear();
  }

  /**
   * Get queue size
   */
  size(): number {
    return this.queue.size;
  }

  /**
   * Update operation retry count
   */
  incrementRetry(id: string): void {
    const op = this.queue.get(id);
    if (op) {
      op.retries++;
      this.queue.set(id, op);
    }
  }
}

/**
 * Sync status tracker
 */
export interface SyncStatus {
  isSyncing: boolean;
  lastSyncTime: number | null;
  pendingCount: number;
  failedCount: number;
}

export class SyncStatusTracker {
  private status: SyncStatus = {
    isSyncing: false,
    lastSyncTime: null,
    pendingCount: 0,
    failedCount: 0,
  };

  private listeners: Set<(status: SyncStatus) => void> = new Set();

  /**
   * Subscribe to sync status changes
   */
  subscribe(listener: (status: SyncStatus) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Notify all listeners
   */
  private notify(): void {
    this.listeners.forEach(listener => listener(this.status));
  }

  /**
   * Update sync status
   */
  setStatus(updates: Partial<SyncStatus>): void {
    this.status = { ...this.status, ...updates };
    this.notify();
  }

  /**
   * Get current status
   */
  getStatus(): SyncStatus {
    return { ...this.status };
  }

  /**
   * Mark sync as started
   */
  startSync(): void {
    this.setStatus({ isSyncing: true });
  }

  /**
   * Mark sync as completed
   */
  completeSync(): void {
    this.setStatus({
      isSyncing: false,
      lastSyncTime: Date.now(),
      pendingCount: 0,
    });
  }

  /**
   * Mark sync as failed
   */
  failSync(failedCount: number): void {
    this.setStatus({
      isSyncing: false,
      failedCount,
    });
  }

  /**
   * Update pending count
   */
  setPendingCount(count: number): void {
    this.setStatus({ pendingCount: count });
  }
}
