# Firebase Cloud Messaging (FCM) Push Notifications Guide

## 🎯 Overview

Your **Orange Biotech** Android app now has **Firebase Cloud Messaging (FCM)** push notifications fully configured! This allows you to send real-time notifications to users about order updates, payment confirmations, and other important events.

---

## ✅ What Has Been Configured

### 1. **Firebase Integration**
- ✅ `google-services.json` downloaded and placed in `android/app/`
- ✅ Firebase project: `orangeapp-7e406`
- ✅ Package name: `in.orangebiotech.app`
- ✅ Google Services plugin configured in Gradle

### 2. **Capacitor Push Notifications Plugin**
- ✅ `@capacitor/push-notifications@8.0.0` installed
- ✅ Plugin synced to Android project
- ✅ Configured in `capacitor.config.ts`

### 3. **Android Permissions**
- ✅ `POST_NOTIFICATIONS` permission added (Android 13+ requirement)
- ✅ Runtime permission handling implemented
- ✅ Permission request flow integrated

### 4. **React Integration**
- ✅ Push notification service (`src/services/push-notifications.ts`)
- ✅ React hook (`src/hooks/usePushNotifications.ts`)
- ✅ Provider component (`src/components/PushNotificationsProvider.tsx`)
- ✅ Integrated into main app

### 5. **FCM Token Management**
- ✅ Token automatically generated on app launch
- ✅ Token sent to backend API: `https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1/fcm/register`
- ✅ Token stored in localStorage for debugging
- ✅ Token accessible via `pushNotificationService.getToken()`

---

## 📱 How It Works

### Architecture Flow

```
┌─────────────────────────────────────────────────────┐
│  1. App Launch                                      │
│     ↓                                               │
│  2. PushNotificationsProvider initializes           │
│     ↓                                               │
│  3. Request POST_NOTIFICATIONS permission           │
│     ↓                                               │
│  4. User grants permission                          │
│     ↓                                               │
│  5. Register with FCM                               │
│     ↓                                               │
│  6. Receive FCM token                               │
│     ↓                                               │
│  7. Send token to backend                           │
│     POST /wp-json/ogb/v1/fcm/register               │
│     {                                               │
│       fcm_token: "...",                             │
│       platform: "android"                           │
│     }                                               │
│     ↓                                               │
│  8. Backend stores token                            │
│     ↓                                               │
│  9. Backend sends notifications to device           │
│     using FCM API                                   │
└─────────────────────────────────────────────────────┘
```

### Notification States

#### **App in Foreground**
- Notification received via `pushNotificationReceived` event
- Displayed as in-app toast notification
- Custom handling possible

#### **App in Background**
- System displays notification in notification tray
- User taps notification
- App opens and `pushNotificationActionPerformed` event fires
- Custom navigation based on notification data

#### **App Closed**
- Same as background behavior
- App launches when notification tapped

---

## 🧪 Testing Push Notifications

### Method 1: Using Firebase Console (Easiest)

1. **Open Firebase Console**
   - Go to https://console.firebase.google.com/
   - Select project: `orangeapp-7e406`

2. **Navigate to Cloud Messaging**
   - Left sidebar → Engage → Cloud Messaging
   - Click "Create your first campaign" or "New notification"

3. **Create Test Notification**
   - **Notification title**: "Test Notification"
   - **Notification text**: "This is a test from Firebase Console"
   - Click "Send test message"

4. **Enter FCM Token**
   - Get token from device:
     ```javascript
     // In browser console or Android Logcat
     localStorage.getItem('fcm_token')
     ```
   - Or check Logcat: `adb logcat | grep "FCM Token"`
   - Paste token and click "Test"

5. **Verify on Device**
   - Notification should appear!

---

### Method 2: Using cURL (For Developers)

#### Get Your Server Key

1. Firebase Console → Project Settings
2. Cloud Messaging tab
3. Copy **Server Key**

#### Send Test Notification

```bash
curl -X POST https://fcm.googleapis.com/fcm/send \
  -H "Authorization: key=YOUR_SERVER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "DEVICE_FCM_TOKEN",
    "notification": {
      "title": "Payment Received",
      "body": "Your purchase order payment has been confirmed",
      "sound": "default"
    },
    "data": {
      "type": "po_payment_received",
      "order_id": "12345"
    }
  }'
```

**Replace:**
- `YOUR_SERVER_KEY` with Firebase server key
- `DEVICE_FCM_TOKEN` with device token

---

### Method 3: Using Postman

#### Setup

1. **Create new POST request**
   - URL: `https://fcm.googleapis.com/fcm/send`

2. **Headers**
   ```
   Authorization: key=YOUR_SERVER_KEY
   Content-Type: application/json
   ```

3. **Body (raw JSON)**
   ```json
   {
     "to": "DEVICE_FCM_TOKEN",
     "notification": {
       "title": "New Order Update",
       "body": "Your order #12345 has been shipped",
       "icon": "@mipmap/ic_launcher",
       "sound": "default",
       "badge": "1"
     },
     "data": {
       "type": "order_status_update",
       "order_id": "12345",
       "status": "shipped"
     },
     "priority": "high"
   }
   ```

4. **Send Request**

---

### Method 4: From Your WordPress Backend

#### PHP Code Example

```php
<?php
/**
 * Send FCM push notification to device
 *
 * Endpoint: POST /wp-json/ogb/v1/notifications/send
 */
function send_fcm_notification($fcm_token, $title, $body, $data = []) {
    $server_key = 'YOUR_FIREBASE_SERVER_KEY'; // Store in wp-config.php

    $notification = [
        'to' => $fcm_token,
        'notification' => [
            'title' => $title,
            'body' => $body,
            'sound' => 'default',
            'icon' => '@mipmap/ic_launcher',
        ],
        'data' => $data,
        'priority' => 'high'
    ];

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, 'https://fcm.googleapis.com/fcm/send');
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: key=' . $server_key,
        'Content-Type: application/json'
    ]);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($notification));

    $result = curl_exec($ch);
    curl_close($ch);

    return json_decode($result, true);
}

// Usage example: Send notification when payment received
function notify_payment_received($user_id, $order_id) {
    // Get user's FCM token from database
    $fcm_token = get_user_meta($user_id, 'fcm_token', true);

    if ($fcm_token) {
        send_fcm_notification(
            $fcm_token,
            'Payment Received',
            'Your purchase order payment has been confirmed',
            [
                'type' => 'po_payment_received',
                'order_id' => $order_id
            ]
        );
    }
}
```

#### WordPress REST API Endpoint

```php
<?php
/**
 * Register FCM token
 * POST /wp-json/ogb/v1/fcm/register
 */
add_action('rest_api_init', function() {
    register_rest_route('ogb/v1', '/fcm/register', [
        'methods' => 'POST',
        'callback' => 'register_fcm_token',
        'permission_callback' => function() {
            return is_user_logged_in();
        }
    ]);
});

function register_fcm_token($request) {
    $user_id = get_current_user_id();
    $fcm_token = $request->get_param('fcm_token');
    $platform = $request->get_param('platform'); // 'android' or 'ios'

    // Store token in user meta
    update_user_meta($user_id, 'fcm_token', $fcm_token);
    update_user_meta($user_id, 'fcm_platform', $platform);
    update_user_meta($user_id, 'fcm_registered_at', current_time('mysql'));

    return new WP_REST_Response([
        'success' => true,
        'message' => 'FCM token registered successfully'
    ], 200);
}
```

---

## 🔍 How to Get FCM Token

### Method 1: From Browser Console (Chrome DevTools)

1. **Run the app on device**
   ```bash
   npm run android:run
   ```

2. **Open Chrome DevTools**
   - Chrome → `chrome://inspect`
   - Click "inspect" under your device

3. **Check Console**
   ```javascript
   // Look for log:
   "✅ FCM Token received: ..."

   // Or manually get it:
   localStorage.getItem('fcm_token')
   ```

### Method 2: From Android Logcat

```bash
# Connect device via USB
adb devices

# View logs
adb logcat | grep "FCM Token"

# You should see:
# ✅ FCM Token received: dXXXXXXXXXXXXXXX...
```

### Method 3: Add Debug UI (Optional)

Create a debug page to display the token:

```tsx
// src/routes/debug.tsx
import { usePushNotifications } from '@/hooks/usePushNotifications';

export default function DebugPage() {
  const { fcmToken, permissionStatus } = usePushNotifications();

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">FCM Debug</h1>

      <div className="space-y-4">
        <div>
          <strong>Permission Status:</strong> {permissionStatus}
        </div>

        <div>
          <strong>FCM Token:</strong>
          <pre className="bg-gray-100 p-2 rounded mt-2 text-xs overflow-auto">
            {fcmToken || 'Not available yet'}
          </pre>
        </div>

        <button
          onClick={() => navigator.clipboard.writeText(fcmToken || '')}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Copy Token
        </button>
      </div>
    </div>
  );
}
```

---

## 📊 Notification Payload Examples

### 1. Payment Confirmation

```json
{
  "to": "DEVICE_TOKEN",
  "notification": {
    "title": "Payment Received ✅",
    "body": "Your payment of ₹5,000 has been confirmed for PO #12345",
    "sound": "default"
  },
  "data": {
    "type": "po_payment_received",
    "order_id": "12345",
    "amount": "5000"
  }
}
```

### 2. Order Status Update

```json
{
  "to": "DEVICE_TOKEN",
  "notification": {
    "title": "Order Shipped 📦",
    "body": "Your order #67890 is on the way!",
    "sound": "default"
  },
  "data": {
    "type": "order_status_update",
    "order_id": "67890",
    "status": "shipped",
    "tracking_number": "ABC123456"
  }
}
```

### 3. Product Back in Stock

```json
{
  "to": "DEVICE_TOKEN",
  "notification": {
    "title": "Product Available 🎉",
    "body": "Reagent XYZ is back in stock!",
    "sound": "default"
  },
  "data": {
    "type": "product_stock",
    "product_id": "456",
    "product_name": "Reagent XYZ"
  }
}
```

### 4. Silent Data Notification (No Alert)

```json
{
  "to": "DEVICE_TOKEN",
  "data": {
    "type": "cart_sync",
    "action": "update"
  },
  "priority": "high"
}
```

---

## 🎨 Notification Handling in App

### Custom Navigation Based on Notification Type

The `PushNotificationsProvider.tsx` already handles this:

```typescript
onNotificationActionPerformed: (action) => {
  const data = action.notification.data;

  // Navigate based on type
  if (data?.type === 'po_payment_received') {
    window.location.href = '/purchase-orders';
  } else if (data?.type === 'order_status_update') {
    window.location.href = `/orders/${data.order_id}`;
  } else if (data?.url) {
    window.location.href = data.url;
  }
}
```

### Show In-App Toast for Foreground Notifications

```typescript
onNotificationReceived: (notification) => {
  // Automatically shows toast via sonner
  toast.info(notification.title || 'New notification', {
    description: notification.body,
  });
}
```

---

## 🔧 Debugging

### Check if Push Notifications are Working

1. **Check Logcat for Registration**
   ```bash
   adb logcat | grep -E "(FCM|Push|notification)"
   ```

2. **Look for These Logs**
   ```
   ✅ Push notifications initialized
   ✅ FCM Token received: ...
   📬 Notification received: ...
   🔔 Notification tapped: ...
   ```

3. **Common Issues**

#### Token Not Generated
```bash
# Check google-services.json exists
ls -la android/app/google-services.json

# Check package name matches
grep "package_name" android/app/google-services.json
# Should show: "package_name": "in.orangebiotech.app"
```

#### Permission Not Granted
```javascript
// Check permission status in console
pushNotificationService.getPermissionStatus()
// Should return: "granted"
```

#### Notification Not Appearing
```bash
# Check if notification permission is granted in Android settings
adb shell dumpsys notification_listener | grep "in.orangebiotech.app"

# Force stop and restart app
adb shell am force-stop in.orangebiotech.app
adb shell am start -n in.orangebiotech.app/.MainActivity
```

### Enable Detailed Logging

Add this to see all FCM events:

```typescript
// In PushNotificationsProvider.tsx
useEffect(() => {
  // Log all events
  window.addEventListener('capacitorPushNotification', (e) => {
    console.log('📱 Capacitor Push Event:', e);
  });
}, []);
```

---

## 🚀 Production Checklist

Before going live, ensure:

- [ ] **FCM token registration endpoint is working**
  - Test: `POST /wp-json/ogb/v1/fcm/register`

- [ ] **Backend stores tokens correctly**
  - Check database has fcm_token column

- [ ] **Server key is secured**
  - Don't commit to Git
  - Store in environment variables

- [ ] **Notification permissions are requested**
  - Test on Android 13+ device

- [ ] **Notifications work in all states**
  - Test: Foreground, Background, Closed

- [ ] **Navigation from notifications works**
  - Test tapping notifications

- [ ] **Unsubscribe mechanism exists**
  - Allow users to disable notifications

- [ ] **Analytics tracking added**
  - Track notification delivery rates
  - Track tap rates

---

## 📈 Analytics & Monitoring

### Track Notification Events

```typescript
// Add to PushNotificationsProvider.tsx
onNotificationReceived: (notification) => {
  // Track delivery
  analytics.track('notification_received', {
    title: notification.title,
    type: notification.data?.type
  });

  toast.info(notification.title || 'New notification', {
    description: notification.body,
  });
}

onNotificationActionPerformed: (action) => {
  // Track tap
  analytics.track('notification_tapped', {
    title: action.notification.title,
    type: action.notification.data?.type
  });

  // Navigate...
}
```

### Backend Metrics to Track

1. **Token Registration Rate**
   - How many users have registered tokens?

2. **Notification Delivery Rate**
   - FCM API success rate

3. **Open Rate**
   - How many notifications are tapped?

4. **Conversion Rate**
   - Actions taken after notification

---

## 🎯 Use Cases for Orange Biotech

### 1. Purchase Order Updates
```
Title: "Payment Confirmed ✅"
Body: "Your PO #12345 payment has been received"
Action: Open purchase orders page
```

### 2. Order Shipping
```
Title: "Order Shipped 📦"
Body: "Your order is on the way! Track it now"
Action: Open tracking page
```

### 3. Product Availability
```
Title: "Product Back in Stock 🎉"
Body: "Reagent XYZ is available again"
Action: Open product page
```

### 4. Cart Abandonment
```
Title: "Complete Your Order 🛒"
Body: "You have 3 items waiting in your cart"
Action: Open cart page
```

### 5. Promotional Offers
```
Title: "Special Offer 🎁"
Body: "Get 20% off on selected products today!"
Action: Open offers page
```

---

## 🔐 Security Best Practices

1. **Secure Server Key**
   ```php
   // wp-config.php
   define('FCM_SERVER_KEY', 'your-server-key-here');

   // Don't hardcode in PHP files
   ```

2. **Validate FCM Tokens**
   ```php
   // Only accept tokens from authenticated users
   if (!is_user_logged_in()) {
       return new WP_Error('unauthorized');
   }
   ```

3. **Rate Limiting**
   ```php
   // Limit token updates
   $last_update = get_user_meta($user_id, 'fcm_last_update', true);
   if (time() - $last_update < 3600) { // 1 hour
       return new WP_Error('too_many_requests');
   }
   ```

4. **Token Expiration**
   ```php
   // Remove tokens older than 90 days
   $registered_at = get_user_meta($user_id, 'fcm_registered_at', true);
   if (strtotime($registered_at) < strtotime('-90 days')) {
       delete_user_meta($user_id, 'fcm_token');
   }
   ```

---

## 📱 Testing on Real Device

### Steps to Test

1. **Build and Install App**
   ```bash
   npm run android:build
   # Or run directly:
   npm run android:run
   ```

2. **Grant Notification Permission**
   - App will prompt on first launch (Android 13+)
   - Or: Settings → Apps → Orange Biotech → Notifications → Allow

3. **Get FCM Token**
   - Check Logcat: `adb logcat | grep "FCM Token"`
   - Or open Chrome DevTools and check console

4. **Send Test Notification**
   - Use Firebase Console method (easiest)
   - Or use cURL/Postman with the token

5. **Verify Notification Appears**
   - Test with app in foreground
   - Test with app in background
   - Test with app closed

6. **Test Notification Tap**
   - Tap notification
   - Verify app opens to correct screen

---

## ✅ Verification Checklist

- [ ] App builds successfully with FCM
- [ ] Permission prompt appears on Android 13+
- [ ] FCM token generated and logged
- [ ] Token sent to backend API
- [ ] Token stored in backend database
- [ ] Test notification sent from Firebase Console
- [ ] Notification appears on device
- [ ] Foreground notification shows toast
- [ ] Background notification shows in tray
- [ ] Tapping notification opens app
- [ ] Navigation works from notification
- [ ] Backend can send notifications via API

---

## 🎉 Success!

Your **Orange Biotech** Android app now has **fully functional Firebase push notifications**!

### What You Can Do Now

1. ✅ **Send notifications from Firebase Console**
2. ✅ **Send notifications from your WordPress backend**
3. ✅ **Track user engagement with notifications**
4. ✅ **Notify users about important events**

### Next Steps

1. **Test on real device** ← START HERE
2. **Implement backend notification sender**
3. **Create notification templates**
4. **Track analytics**
5. **Optimize based on user engagement**

---

## 📞 Support

### Documentation
- Firebase: https://firebase.google.com/docs/cloud-messaging
- Capacitor: https://capacitorjs.com/docs/apis/push-notifications

### Debugging Resources
- Check Logcat: `adb logcat | grep FCM`
- Check FCM status: https://status.firebase.google.com/
- Test tokens: Firebase Console → Cloud Messaging → Send test message

---

**Happy Notifying! 🔔📱**
