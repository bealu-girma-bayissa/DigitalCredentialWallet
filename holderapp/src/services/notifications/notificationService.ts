/**
 * Notification Service
 * 
 * Handles push notifications for new credentials, requests, and updates
 * Uses Expo Notifications API for cross-platform support
 * 
 * Note: Push notifications are not available in Expo Go (SDK 53+)
 * They require a development build or EAS build
 */
import { Platform } from 'react-native';

let Notifications: any = null;
let Constants: any = null;

// Try to import notifications - will fail in Expo Go
try {
  Constants = require('expo-constants').default; 
  
  // Only attempt to load and configure expo-notifications if NOT in Expo Go
  if (Constants?.appOwnership !== 'expo') {
    Notifications = require('expo-notifications');
    
    // Configure notification behavior
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  } else {
    console.log('[Notifications] Push notifications disabled in Expo Go environment');
  }
} catch (error) {
  console.warn('[Notifications] Not available in this environment (Expo Go does not support push notifications)');
}

export interface NotificationPayload {
  type: 'credential_received' | 'credential_request' | 'credential_revoked' | 'sync_complete' | 'sync_error' | 'account_alert';
  title: string;
  body: string;
  data?: Record<string, any>;
}

class NotificationService {
  private isInitialized = false;
  private expoPushToken: string | null = null;

  /**
   * Initialize notification service
   * Must be called on app startup
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    // Skip if notifications not available (e.g., Expo Go)
    if (!Notifications) {
      console.log('[Notifications] Skipped - not available in this environment');
      return;
    }

    try {
      console.log('[Notifications] Initializing...');

      // Request permissions
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.warn('[Notifications] Permission not granted');
        return;
      }

      // Get Expo push token
      if (Platform.OS !== 'web') {
        try {
          const tokenData = await Notifications.getExpoPushTokenAsync();
          this.expoPushToken = tokenData.data;
          console.log('[Notifications] Expo push token:', this.expoPushToken?.substring(0, 20) + '...');
        } catch (tokenError) {
          console.warn('[Notifications] Could not get push token (expected in development/bare workflows):', tokenError instanceof Error ? tokenError.message : String(tokenError));
        }
      }

      // Set up notification listeners
      this.setupListeners();

      this.isInitialized = true;
      console.log('[Notifications] Initialized successfully');
    } catch (error) {
      // Use friendly error handling for notifications
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('permission')) {
        console.warn('[Notifications] Setup failed: Permissions not granted');
      } else if (message.includes('Push Notifications')) {
        console.warn('[Notifications] Setup failed: Environment does not support push notifications');
      } else {
        console.error('[Notifications] Initialization failed:', error);
      }
    }
  }

  /**
   * Set up notification event listeners
   */
  private setupListeners(): void {
    if (!Notifications) return;
    
    // Listen for notifications when app is in foreground
    this.foregroundSubscription = Notifications.addNotificationReceivedListener((notification: any) => {
      console.log('[Notifications] Received notification:', notification.request.content.title);
      this.handleNotification(notification);
    });

    // Listen for notification taps
    this.responseSubscription = Notifications.addNotificationResponseReceivedListener((response: any) => {
      console.log('[Notifications] Notification tapped:', response.notification.request.content.title);
      this.handleNotificationTap(response.notification);
    });
  }

  private foregroundSubscription: any = null;
  private responseSubscription: any = null;

  /**
   * Handle incoming notification
   */
  private handleNotification(notification: any): void {
    const { title, body, data } = notification.request.content;
    console.log('[Notifications] Handling notification:', { title, body, data });
    
    // Trigger any app-specific logic based on notification type
    if (data?.type && typeof data.type === 'string') {
      this.onNotificationReceived?.(data.type, { title, body, data });
    }
  }

  /**
   * Handle notification tap
   */
  private handleNotificationTap(notification: any): void {
    const { data } = notification.request.content;
    console.log('[Notifications] Notification tapped, data:', data);
    
    // Navigate based on notification type
    if (data?.type && typeof data.type === 'string') {
      this.onNotificationTapped?.(data.type, data);
    }
  }

  /**
   * Callback when notification is received
   */
  onNotificationReceived?: (type: string, notification: any) => void;

  /**
   * Callback when notification is tapped
   */
  onNotificationTapped?: (type: string, data: any) => void;

  /**
   * Get Expo push token for backend registration
   */
  getExpoPushToken(): string | null {
    return this.expoPushToken;
  }

  /**
   * Send local notification (for testing)
   */
  async sendLocalNotification(payload: NotificationPayload): Promise<void> {
    if (!Notifications) {
      console.log('[Notifications] Skipped - not available in this environment');
      return;
    }
    
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: payload.title,
          body: payload.body,
          data: {
            type: payload.type,
            ...payload.data,
          },
          sound: 'default',
          badge: 1,
        },
        trigger: null, // Send immediately
      });
      console.log('[Notifications] Local notification sent:', payload.title);
    } catch (error) {
      console.error('[Notifications] Failed to send local notification:', error);
    }
  }

  /**
   * Send credential received notification
   */
  async notifyCredentialReceived(credentialName: string, issuer: string): Promise<void> {
    await this.sendLocalNotification({
      type: 'credential_received',
      title: 'New Credential',
      body: `You received "${credentialName}" from ${issuer}`,
      data: {
        credentialName,
        issuer,
      },
    });
  }

  /**
   * Send credential request notification
   */
  async notifyCredentialRequest(verifierName: string, purpose?: string): Promise<void> {
    await this.sendLocalNotification({
      type: 'credential_request',
      title: 'Credential Request',
      body: `${verifierName} is requesting your credentials${purpose ? ': ' + purpose : ''}`,
      data: {
        verifierName,
        purpose,
      },
    });
  }

  /**
   * Send credential revoked notification
   */
  async notifyCredentialRevoked(credentialName: string): Promise<void> {
    await this.sendLocalNotification({
      type: 'credential_revoked',
      title: 'Credential Revoked',
      body: `Your "${credentialName}" credential has been revoked`,
      data: {
        credentialName,
      },
    });
  }

  /**
   * Send sync complete notification
   */
  async notifySyncComplete(count: number): Promise<void> {
    await this.sendLocalNotification({
      type: 'sync_complete',
      title: 'Sync Complete',
      body: `${count} credential${count !== 1 ? 's' : ''} synchronized`,
      data: {
        count,
      },
    });
  }

  /**
   * Send sync error notification
   */
  async notifySyncError(count: number, details?: string): Promise<void> {
    await this.sendLocalNotification({
      type: 'sync_error',
      title: 'Sync Issue',
      body: `${count} credential${count !== 1 ? 's' : ''} failed to sync`,
      data: {
        count,
        details,
      },
    });
  }

  /**
   * Send account alert notification
   */
  async notifyAccountAlert(message: string): Promise<void> {
    await this.sendLocalNotification({
      type: 'account_alert',
      title: 'Account Alert',
      body: message,
    });
  }

  /**
   * Clean up listeners
   */
  cleanup(): void {
    if (this.foregroundSubscription) {
      this.foregroundSubscription.remove();
    }
    if (this.responseSubscription) {
      this.responseSubscription.remove();
    }
    console.log('[Notifications] Cleaned up listeners');
  }
}

export const notificationService = new NotificationService();
