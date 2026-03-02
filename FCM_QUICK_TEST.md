# 🚀 FCM Push Notifications - Quick Test Guide

## ⚡ 3-Minute Test (Start Here!)

### Step 1: Build & Run App (1 min)

```bash
# Build and run on connected Android device
npm run android:run
```

### Step 2: Get FCM Token (30 sec)

**Option A: From Logcat**
```bash
adb logcat | grep "FCM Token"
# Look for: "✅ FCM Token received: dXXXXXXXX..."
```

**Option B: From Chrome DevTools**
```bash
# 1. Open Chrome: chrome://inspect
# 2. Click "inspect" under your device
# 3. In console, run:
localStorage.getItem('fcm_token')
```

### Step 3: Send Test Notification (1.5 min)

#### Using Firebase Console (Easiest!)

1. **Open Firebase Console**
   - https://console.firebase.google.com/
   - Select project: `orangeapp-7e406`

2. **Go to Cloud Messaging**
   - Left sidebar → Engage → Cloud Messaging
   - Click "Send your first message" or "New notification"

3. **Fill in Details**
   - **Title**: "Test Push Notification"
   - **Text**: "Hello from Firebase! 🎉"
   - Click "Send test message"

4. **Enter FCM Token**
   - Paste the token from Step 2
   - Click "Test"

5. **✅ Check Device**
   - Notification should appear!

---

## 🧪 Testing Different Scenarios

### Test 1: App in Foreground
1. Keep app open on device
2. Send notification from Firebase Console
3. **Expected**: Toast notification appears in app

### Test 2: App in Background
1. Press home button (app still running)
2. Send notification from Firebase Console
3. **Expected**: Notification appears in notification tray
4. Tap notification → app opens

### Test 3: App Closed
1. Swipe away app from recent apps
2. Send notification from Firebase Console
3. **Expected**: Notification appears in notification tray
4. Tap notification → app launches

---

## 📋 Quick cURL Test

```bash
# Replace YOUR_SERVER_KEY and DEVICE_FCM_TOKEN
curl -X POST https://fcm.googleapis.com/fcm/send \
  -H "Authorization: key=YOUR_SERVER_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "DEVICE_FCM_TOKEN",
    "notification": {
      "title": "Payment Received ✅",
      "body": "Your order #12345 has been confirmed"
    },
    "data": {
      "type": "po_payment_received",
      "order_id": "12345"
    }
  }'
```

**Get Server Key:**
1. Firebase Console → Project Settings → Cloud Messaging
2. Copy "Server key"

---

## 🔍 Troubleshooting

### Token Not Generated?

```bash
# 1. Check google-services.json exists
ls android/app/google-services.json

# 2. Check package name matches
grep "package_name" android/app/google-services.json
# Should show: "in.orangebiotech.app"

# 3. Clean and rebuild
npm run android:sync
npx cap sync android
```

### Permission Not Granted?

```bash
# Check permission in Android settings:
# Settings → Apps → Orange Biotech → Notifications → ON

# Or reset permissions:
adb shell pm clear in.orangebiotech.app
# Then restart app and grant permission
```

### Notification Not Received?

```bash
# 1. Check Logcat for errors
adb logcat | grep -E "(FCM|GCM|firebase)"

# 2. Verify internet connection on device

# 3. Check Firebase status
# https://status.firebase.google.com/

# 4. Verify token is valid (should be ~152 characters)
```

---

## ✅ Success Indicators

You'll know it's working when you see:

### In Logcat:
```
✅ Push notifications initialized
✅ FCM Token received: dXXXXXXXX...
Push registration success, token: dXXXXXXXX...
FCM token sent to backend successfully
```

### On Device:
- Permission prompt appears (Android 13+)
- Toast: "Push notifications enabled"
- Notification appears in tray when sent

### In Chrome DevTools Console:
```javascript
localStorage.getItem('fcm_token')
// Returns: "dXXXXXXXXXXXXXXXXXXXXXXXX..."
```

---

## 📊 Test Notification Templates

### 1. Simple Notification
```json
{
  "to": "TOKEN",
  "notification": {
    "title": "Hello!",
    "body": "This is a test"
  }
}
```

### 2. With Navigation
```json
{
  "to": "TOKEN",
  "notification": {
    "title": "New Order",
    "body": "Order #123 confirmed"
  },
  "data": {
    "type": "order_status_update",
    "order_id": "123"
  }
}
```

### 3. Silent (Data Only)
```json
{
  "to": "TOKEN",
  "data": {
    "type": "cart_sync",
    "silent": "true"
  }
}
```

---

## 🎯 Quick Verification

| Check | Status |
|-------|--------|
| App builds without errors | ✅ |
| Permission prompt shows | ✅ |
| FCM token generated | ✅ |
| Token sent to backend | ✅ |
| Test notification received | ✅ |
| Notification tap works | ✅ |

---

## 📱 Backend Integration (WordPress)

### Save FCM Token (Already Implemented)

The app automatically sends tokens to:
```
POST https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1/fcm/register
```

**Payload:**
```json
{
  "fcm_token": "dXXXXXXXX...",
  "platform": "android",
  "device_info": {
    "userAgent": "...",
    "timestamp": "2025-01-13T10:30:00Z"
  }
}
```

### Send Notification from Backend (To Implement)

```php
<?php
function send_push_notification($fcm_token, $title, $body, $data = []) {
    $server_key = 'YOUR_FIREBASE_SERVER_KEY';

    $notification = [
        'to' => $fcm_token,
        'notification' => [
            'title' => $title,
            'body' => $body,
            'sound' => 'default'
        ],
        'data' => $data
    ];

    $ch = curl_init('https://fcm.googleapis.com/fcm/send');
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

// Usage:
send_push_notification(
    $user_fcm_token,
    'Payment Received',
    'Your payment has been confirmed',
    ['type' => 'po_payment_received', 'order_id' => '123']
);
?>
```

---

## 🎉 You're All Set!

**Firebase Project:** orangeapp-7e406
**Package Name:** in.orangebiotech.app
**Status:** ✅ Fully Configured

### Next Actions:
1. ✅ **Test on real device** (follow steps above)
2. ⏭️ **Implement backend notification sender**
3. ⏭️ **Set up automated notifications for PO updates**

**For detailed guide, see:** `FCM_PUSH_NOTIFICATIONS_GUIDE.md`

---

**Questions? Check the full guide or logs!** 🚀
