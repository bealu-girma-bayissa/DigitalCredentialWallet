/**
 * Background Sync Error Handler
 * 
 * Handles errors during background operations silently
 * Never interrupts user experience
 * Logs errors internally for debugging
 */

import { sanitizeErrorForLogging } from './userFriendlyErrors';
import { sendSanitizedLog } from './externalLogger';

export interface BackgroundSyncError {
  operation: string;
  error: any;
  timestamp: number;
  retryCount: number;
  shouldRetry: boolean;
}

export class BackgroundSyncErrorHandler {
  private errors: Map<string, BackgroundSyncError> = new Map();
  private maxErrors = 100;
  private listeners: Set<(error: BackgroundSyncError) => void> = new Set();

  /**
   * Handle background sync error silently
   * Never shows alerts or interrupts user
   */
  handleError(
    operation: string,
    error: any,
    retryCount: number = 0
  ): BackgroundSyncError {
    const shouldRetry = this.shouldRetryOperation(error, retryCount);
    
    const syncError: BackgroundSyncError = {
      operation,
      error: sanitizeErrorForLogging(error),
      timestamp: Date.now(),
      retryCount,
      shouldRetry,
    };

    // Store error for debugging
    this.storeError(operation, syncError);

    // Log internally
    this.logError(syncError);

    // Notify listeners (for internal monitoring)
    this.notifyListeners(syncError);

    return syncError;
  }

  /**
   * Determine if operation should be retried
   */
  private shouldRetryOperation(error: any, retryCount: number): boolean {
    // Don't retry if max retries reached
    if (retryCount >= 3) {
      return false;
    }

    const message = String(error?.message || '').toLowerCase();
    const status = error?.status || error?.statusCode;

    // Retry on network errors
    if (message.includes('network') || message.includes('timeout')) {
      return true;
    }

    // Retry on server errors (5xx)
    if (status >= 500 && status < 600) {
      return true;
    }

    // Retry on timeout
    if (status === 408) {
      return true;
    }

    // Don't retry on client errors (4xx) except 408
    if (status >= 400 && status < 500) {
      return false;
    }

    return false;
  }

  /**
   * Store error for later analysis
   */
  private storeError(operation: string, error: BackgroundSyncError): void {
    const key = `${operation}_${error.timestamp}`;
    
    if (this.errors.size >= this.maxErrors) {
      // Remove oldest error
      const firstKey = this.errors.keys().next().value;
      this.errors.delete(firstKey);
    }

    this.errors.set(key, error);
  }

  /**
   * Log error internally (never to user)
   */
  private logError(error: BackgroundSyncError): void {
    if (__DEV__) {
      console.log(`[Background Sync] ${error.operation}:`, {
        category: error.error.category,
        status: error.error.status,
        retryCount: error.retryCount,
        shouldRetry: error.shouldRetry,
        timestamp: new Date(error.timestamp).toISOString(),
      });
    }

    void sendSanitizedLog({
      source: 'background-sync',
      context: error.operation,
      payload: {
        category: error.error.category,
        status: error.error.status,
        retryCount: error.retryCount,
        shouldRetry: error.shouldRetry,
      },
    });
  }

  /**
   * Subscribe to background errors (for internal monitoring only)
   */
  subscribe(listener: (error: BackgroundSyncError) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Notify listeners
   */
  private notifyListeners(error: BackgroundSyncError): void {
    this.listeners.forEach(listener => {
      try {
        listener(error);
      } catch (e) {
        console.error('Error in background sync listener:', e);
      }
    });
  }

  /**
   * Get all stored errors (for debugging)
   */
  getErrors(): BackgroundSyncError[] {
    return Array.from(this.errors.values());
  }

  /**
   * Get errors for specific operation
   */
  getErrorsByOperation(operation: string): BackgroundSyncError[] {
    return Array.from(this.errors.values()).filter(e => e.operation === operation);
  }

  /**
   * Clear all errors
   */
  clear(): void {
    this.errors.clear();
  }

  /**
   * Get error count
   */
  getErrorCount(): number {
    return this.errors.size;
  }
}

/**
 * Global background sync error handler instance
 */
export const backgroundSyncErrorHandler = new BackgroundSyncErrorHandler();

/**
 * Wrapper for background operations
 * Handles errors silently without interrupting user
 */
export async function executeBackgroundOperation<T>(
  operation: () => Promise<T>,
  operationName: string,
  retryCount: number = 0
): Promise<T | null> {
  try {
    return await operation();
  } catch (error) {
    const syncError = backgroundSyncErrorHandler.handleError(
      operationName,
      error,
      retryCount
    );

    // If should retry, return null and let caller handle retry
    if (syncError.shouldRetry) {
      return null;
    }

    // If shouldn't retry, still return null (don't throw)
    // This ensures background operations never crash the app
    return null;
  }
}

/**
 * Wrapper for background operations with retry logic
 */
export async function executeBackgroundOperationWithRetry<T>(
  operation: () => Promise<T>,
  operationName: string,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T | null> {
  let lastError: any;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      const syncError = backgroundSyncErrorHandler.handleError(
        operationName,
        error,
        attempt
      );

      // If shouldn't retry, give up
      if (!syncError.shouldRetry) {
        return null;
      }

      // Wait before retrying (exponential backoff)
      if (attempt < maxRetries - 1) {
        const delay = delayMs * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  // All retries exhausted, return null
  return null;
}
