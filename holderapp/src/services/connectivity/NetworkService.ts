/**
 * NetworkService - Manages online/offline state and network detection
 */
import NetInfo from '@react-native-community/netinfo';

export type NetworkStatus = 'online' | 'offline' | 'unknown';

interface NetworkListener {
  (status: NetworkStatus): void;
}

class NetworkService {
  private status: NetworkStatus = 'unknown';
  private listeners: Set<NetworkListener> = new Set();
  private subscription: (() => void) | null = null;

  constructor() {
    this.init();
  }

  private init() {
    this.subscription = NetInfo.addEventListener(state => {
      const newStatus = state.isConnected === true ? 'online' : 
                        state.isConnected === false ? 'offline' : 'unknown';
      
      if (newStatus !== this.status) {
        this.status = newStatus;
        this.notifyListeners();
      }
    });

    // Get initial state
    NetInfo.fetch().then(state => {
      this.status = state.isConnected === true ? 'online' : 
                    state.isConnected === false ? 'offline' : 'unknown';
    });
  }

  private notifyListeners() {
    this.listeners.forEach(listener => {
      try {
        listener(this.status);
      } catch (error) {
        console.error('Network listener error:', error);
      }
    });
  }

  isOnline(): boolean {
    return this.status === 'online';
  }

  isOffline(): boolean {
    return this.status === 'offline';
  }

  getStatus(): NetworkStatus {
    return this.status;
  }

  subscribe(listener: NetworkListener): () => void {
    this.listeners.add(listener);
    // Immediately notify with current status
    listener(this.status);
    
    return () => {
      this.listeners.delete(listener);
    };
  }

  async waitForOnline(timeout = 30000): Promise<boolean> {
    if (this.isOnline()) return true;

    return new Promise((resolve) => {
      const unsubscribe = this.subscribe((status) => {
        if (status === 'online') {
          unsubscribe();
          resolve(true);
        }
      });

      setTimeout(() => {
        unsubscribe();
        resolve(false);
      }, timeout);
    });
  }

  cleanup() {
    if (this.subscription) {
      this.subscription();
      this.subscription = null;
    }
    this.listeners.clear();
  }
}

export const networkService = new NetworkService();