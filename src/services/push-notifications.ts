import { PushNotifications } from '@capacitor/push-notifications';
import type {
  Token,
  PushNotificationSchema,
  ActionPerformed,
  RegistrationError,
} from '@capacitor/push-notifications';

export interface PushNotificationConfig {
  onTokenReceived?: (token: string) => void;
  onNotificationReceived?: (notification: PushNotificationSchema) => void;
  onNotificationActionPerformed?: (action: ActionPerformed) => void;
  onRegistrationError?: (error: RegistrationError) => void;
}

class PushNotificationService {
  private fcmToken: string | null = null;
  private isInitialized = false;
  private config: PushNotificationConfig = {};

  /**
   * Initialize push notifications
   * Must be called after app is ready
   */
  async initialize(config: PushNotificationConfig = {}): Promise<void> {
    if (this.isInitialized) {
      console.log('Push notifications already initialized');
      return;
    }

    this.config = config;

    try {
      // Request permission to use push notifications
      // iOS will prompt user, Android 13+ will also prompt
      const permResult = await PushNotifications.requestPermissions();

      if (permResult.receive === 'granted') {
        // Register with Apple / Google to receive push via APNS/FCM
        await PushNotifications.register();
        console.log('Push notifications registered successfully');
      } else {
        console.warn('Push notification permission not granted:', permResult.receive);
      }

      // Set up listeners
      this.setupListeners();

      this.isInitialized = true;
    } catch (error) {
      console.error('Error initializing push notifications:', error);
      throw error;
    }
  }

  /**
   * Setup all push notification listeners
   */
  private setupListeners(): void {
    // On successful registration
    PushNotifications.addListener('registration', (token: Token) => {
      console.log('Push registration success, token:', token.value);
      this.fcmToken = token.value;

      // Call the callback if provided
      if (this.config.onTokenReceived) {
        this.config.onTokenReceived(token.value);
      }

      // You can send this token to your backend
      this.sendTokenToBackend(token.value);
    });

    // On registration error
    PushNotifications.addListener('registrationError', (error: RegistrationError) => {
      console.error('Error on registration:', JSON.stringify(error));

      if (this.config.onRegistrationError) {
        this.config.onRegistrationError(error);
      }
    });

    // Show notification when app is in foreground
    PushNotifications.addListener(
      'pushNotificationReceived',
      (notification: PushNotificationSchema) => {
        console.log('Push notification received:', notification);

        if (this.config.onNotificationReceived) {
          this.config.onNotificationReceived(notification);
        }
      }
    );

    // Method called when user taps on a notification
    PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (action: ActionPerformed) => {
        console.log('Push notification action performed:', action);

        if (this.config.onNotificationActionPerformed) {
          this.config.onNotificationActionPerformed(action);
        }
      }
    );
  }

  /**
   * Send FCM token to your backend
   * This allows your server to send push notifications to this device
   */
  private async sendTokenToBackend(token: string): Promise<void> {
    try {
      const response = await fetch('https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1/fcm/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token') || ''}`,
        },
        body: JSON.stringify({
          fcm_token: token,
          platform: 'android',
          device_info: {
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString(),
          }
        }),
      });

      if (response.ok) {
        console.log('FCM token sent to backend successfully');
      } else {
        console.warn('Failed to send FCM token to backend:', response.status);
      }
    } catch (error) {
      console.error('Error sending FCM token to backend:', error);
      // Don't throw - token is saved locally, will retry on next app start
    }
  }

  /**
   * Get the current FCM token
   */
  getToken(): string | null {
    return this.fcmToken;
  }

  /**
   * Check if push notifications are available on this platform
   */
  async isAvailable(): Promise<boolean> {
    try {
      const result = await PushNotifications.checkPermissions();
      return result.receive !== 'denied';
    } catch (error) {
      return false;
    }
  }

  /**
   * Get current permission status
   */
  async getPermissionStatus(): Promise<'granted' | 'denied' | 'prompt' | 'prompt-with-rationale'> {
    try {
      const result = await PushNotifications.checkPermissions();
      return result.receive;
    } catch (error) {
      return 'denied';
    }
  }

  /**
   * Request permissions again (useful if user denied initially)
   */
  async requestPermissions(): Promise<boolean> {
    try {
      const result = await PushNotifications.requestPermissions();
      return result.receive === 'granted';
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  /**
   * Remove all listeners (call on app unmount/cleanup)
   */
  async cleanup(): Promise<void> {
    await PushNotifications.removeAllListeners();
    this.isInitialized = false;
    this.fcmToken = null;
  }

  /**
   * Get all delivered notifications (Android only)
   */
  async getDeliveredNotifications(): Promise<PushNotificationSchema[]> {
    try {
      const result = await PushNotifications.getDeliveredNotifications();
      return result.notifications;
    } catch (error) {
      console.error('Error getting delivered notifications:', error);
      return [];
    }
  }

  /**
   * Remove all delivered notifications
   */
  async removeAllDeliveredNotifications(): Promise<void> {
    try {
      await PushNotifications.removeAllDeliveredNotifications();
    } catch (error) {
      console.error('Error removing delivered notifications:', error);
    }
  }
}

// Export singleton instance
export const pushNotificationService = new PushNotificationService();

// Export types
export type {
  Token,
  PushNotificationSchema,
  ActionPerformed,
  RegistrationError,
};
