import { pushNotificationService } from './push-notifications';

/**
 * Device Token Registration Service
 * Handles FCM token registration with WordPress backend
 */

interface RegisterDeviceTokenParams {
  accessToken: string;
  deviceToken?: string;
}

interface RegisterDeviceTokenResponse {
  status: number;
  message: string;
}

const API_URL = 'https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1/user/register-device';
const MAX_RETRIES = 3;
const RETRY_DELAY = 5000; // 5 seconds

/**
 * Register device token with backend
 * Required after login and after placing purchase order
 */
export async function registerDeviceToken(
  params: RegisterDeviceTokenParams
): Promise<RegisterDeviceTokenResponse> {
  const { accessToken, deviceToken } = params;

  // Get FCM token from push notification service if not provided
  let token = deviceToken;
  if (!token) {
    token = pushNotificationService.getToken() || undefined;
  }

  // If token is still empty, throw error
  if (!token) {
    console.error('❌ FCM token is empty. Cannot register device.');
    throw new Error('FCM token is empty');
  }

  console.log('📱 Registering device token with backend...');
  console.log('🔑 Access Token:', accessToken.substring(0, 20) + '...');
  console.log('📲 Device Token:', token.substring(0, 20) + '...');

  const requestBody = {
    access_token: accessToken,
    device_token: token,
    platform: 'android',
  };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();

    if (response.ok && data.status === 1) {
      console.log('✅ Device token registered successfully:', data.message);
      // Store registration timestamp
      localStorage.setItem('device_token_registered_at', new Date().toISOString());
      localStorage.setItem('device_token_last_registered', token);
      return data;
    } else {
      console.error('❌ Failed to register device token:', data);
      throw new Error(data.message || 'Failed to register device token');
    }
  } catch (error) {
    console.error('❌ Error registering device token:', error);
    throw error;
  }
}

/**
 * Register device token with retry mechanism
 * Retries up to MAX_RETRIES times with RETRY_DELAY between attempts
 */
export async function registerDeviceTokenWithRetry(
  params: RegisterDeviceTokenParams,
  retryCount = 0
): Promise<RegisterDeviceTokenResponse> {
  try {
    return await registerDeviceToken(params);
  } catch (error) {
    if (retryCount < MAX_RETRIES) {
      console.warn(
        `⚠️ Retrying device token registration (${retryCount + 1}/${MAX_RETRIES}) in ${RETRY_DELAY / 1000}s...`
      );
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY));
      return registerDeviceTokenWithRetry(params, retryCount + 1);
    } else {
      console.error('❌ Max retries reached. Device token registration failed.');
      throw error;
    }
  }
}

/**
 * Register device token after login
 * Should be called immediately after successful login
 */
export async function registerDeviceTokenAfterLogin(accessToken: string): Promise<void> {
  console.log('🔐 User logged in. Registering device token...');

  try {
    await registerDeviceTokenWithRetry({ accessToken });
    console.log('✅ Device token registered after login');
  } catch (error) {
    console.error('❌ Failed to register device token after login:', error);
    // Don't throw - app should continue even if registration fails
  }
}

/**
 * Register device token after placing purchase order
 * Should be called after successful PO creation
 */
export async function registerDeviceTokenAfterPurchaseOrder(accessToken: string): Promise<void> {
  console.log('🛒 Purchase order placed. Registering device token...');

  try {
    await registerDeviceTokenWithRetry({ accessToken });
    console.log('✅ Device token registered after purchase order');
  } catch (error) {
    console.error('❌ Failed to register device token after purchase order:', error);
    // Don't throw - app should continue even if registration fails
  }
}

/**
 * Check if device token has changed since last registration
 */
export function hasDeviceTokenChanged(): boolean {
  const currentToken = pushNotificationService.getToken();
  const lastRegisteredToken = localStorage.getItem('device_token_last_registered');

  if (!currentToken) {
    return false;
  }

  return currentToken !== lastRegisteredToken;
}

/**
 * Force re-registration of device token
 * Useful when token changes or after a long period
 */
export async function forceRegisterDeviceToken(accessToken: string): Promise<void> {
  console.log('🔄 Force re-registering device token...');

  try {
    await registerDeviceTokenWithRetry({ accessToken });
    console.log('✅ Device token force re-registered successfully');
  } catch (error) {
    console.error('❌ Failed to force re-register device token:', error);
  }
}
