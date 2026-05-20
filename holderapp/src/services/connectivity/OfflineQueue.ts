/**
 * OfflineQueue - Manages queued operations when offline
 * Automatically processes queue when back online
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { networkService } from './NetworkService';

export type QueueOperationType = 
  | 'credential_request'
  | 'credential_accept'
  | 'credential_sync'
  | 'presentation_verification'
  | 'activity_log';

export interface QueuedOperation {
  id: string;
  type: QueueOperationType;
  payload: any;
  createdAt: string;
  retryCount: number;
  maxRetries: number;
}

class OfflineQueue {
  private readonly QUEUE_KEY = '@wallet_offline_queue';
  private isProcessing = false;
  private unsubscribeNetwork?: () => void;

  constructor() {
    this.init();
  }

  private init() {
    // Subscribe to network changes to auto-process queue when online
    this.unsubscribeNetwork = networkService.subscribe((status) => {
      if (status === 'online') {
        this.processQueue().catch(console.error);
      }
    });
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  async enqueue(
    type: QueueOperationType,
    payload: any,
    maxRetries = 3
  ): Promise<string> {
    const operation: QueuedOperation = {
      id: this.generateId(),
      type,
      payload,
      createdAt: new Date().toISOString(),
      retryCount: 0,
      maxRetries,
    };

    const queue = await this.getQueue();
    queue.push(operation);
    await this.saveQueue(queue);

    // Try to process immediately if online
    if (networkService.isOnline()) {
      this.processQueue().catch(console.error);
    }

    return operation.id;
  }

  async getQueue(): Promise<QueuedOperation[]> {
    try {
      const data = await AsyncStorage.getItem(this.QUEUE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading queue:', error);
      return [];
    }
  }

  private async saveQueue(queue: QueuedOperation[]): Promise<void> {
    try {
      await AsyncStorage.setItem(this.QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error('Error saving queue:', error);
    }
  }

  async processQueue(): Promise<{ success: number; failed: number }> {
    if (this.isProcessing) {
      return { success: 0, failed: 0 };
    }

    this.isProcessing = true;
    let success = 0;
    let failed = 0;

    try {
      let queue = await this.getQueue();
      const remaining: QueuedOperation[] = [];

      for (const operation of queue) {
        // Skip if max retries exceeded
        if (operation.retryCount >= operation.maxRetries) {
          failed++;
          console.warn(`Operation ${operation.id} exceeded max retries`);
          continue;
        }

        try {
          await this.executeOperation(operation);
          success++;
        } catch (error) {
          console.error(`Failed to process operation ${operation.id}:`, error);
          operation.retryCount++;
          remaining.push(operation);
          failed++;
        }
      }

      await this.saveQueue(remaining);
    } finally {
      this.isProcessing = false;
    }

    return { success, failed };
  }

  private async executeOperation(operation: QueuedOperation): Promise<void> {
    // Import the appropriate handler based on operation type
    switch (operation.type) {
      case 'credential_request':
        // This will be handled by the credential service
        console.log('Processing credential request:', operation.payload);
        break;
      case 'credential_accept':
        console.log('Processing credential accept:', operation.payload);
        break;
      case 'credential_sync':
        console.log('Processing credential sync:', operation.payload);
        break;
      case 'presentation_verification':
        console.log('Processing presentation verification:', operation.payload);
        break;
      case 'activity_log':
        console.log('Processing activity log:', operation.payload);
        break;
      default:
        throw new Error(`Unknown operation type: ${operation.type}`);
    }
  }

  async getQueueStatus(): Promise<{ pending: number; processing: boolean }> {
    const queue = await this.getQueue();
    return {
      pending: queue.length,
      processing: this.isProcessing,
    };
  }

  async clearQueue(): Promise<void> {
    await this.saveQueue([]);
  }

  cleanup() {
    if (this.unsubscribeNetwork) {
      this.unsubscribeNetwork();
      this.unsubscribeNetwork = undefined;
    }
  }
}

export const offlineQueue = new OfflineQueue();