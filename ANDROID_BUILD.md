# Android App Build Guide

This web app has been successfully converted to an Android app using **Capacitor**. Follow the instructions below to build and run the Android app.

## Prerequisites

Before building the Android app, ensure you have:

1. **Node.js** (v18 or higher)
2. **Android Studio** (latest version)
3. **JDK 17** or higher
4. **Android SDK** (API 33 or higher)
5. **Gradle** (comes with Android Studio)

## Project Setup

The project now includes Capacitor with Android platform:

```
📦 Project Structure
├── android/                 # Native Android project
│   ├── app/
│   ├── build.gradle
│   └── settings.gradle
├── dist/                    # Built web assets
├── src/                     # React source code
├── capacitor.config.ts      # Capacitor configuration
└── package.json
```

## Available Commands

### 1. Build Web Assets
```bash
npm run build
```
Builds the React web app and outputs to `dist/` folder.

### 2. Sync Android Project
```bash
npm run android:sync
```
- Builds the web app
- Copies web assets to Android project
- Updates native Android dependencies

### 3. Open in Android Studio
```bash
npm run android:open
```
Opens the Android project in Android Studio for:
- Visual editing
- Running on emulator/device
- Debugging
- Build configuration

### 4. Run on Device/Emulator
```bash
npm run android:run
```
- Syncs the project
- Launches the app on connected device or running emulator

### 5. Build Release APK
```bash
npm run android:build
```
Builds a production-ready APK file located at:
```
android/app/build/outputs/apk/release/app-release.apk
```

## Development Workflow

### Option 1: Quick Development (Recommended)
1. Make changes to React code in `src/`
2. Run `npm run android:sync`
3. Refresh the app on device (Ctrl+R or Cmd+R)

### Option 2: Android Studio Development
1. Run `npm run android:open`
2. Use Android Studio to run/debug
3. Make React changes and sync when needed

## Building for Production

### Step 1: Build Web Assets
```bash
npm run build
```

### Step 2: Sync to Android
```bash
npx cap sync android
```

### Step 3: Open Android Studio
```bash
npm run android:open
```

### Step 4: Generate Signed APK

1. In Android Studio, go to: **Build → Generate Signed Bundle / APK**
2. Choose **APK**
3. Create or select keystore:
   - **Keystore path**: Choose location
   - **Password**: Create strong password
   - **Key alias**: `orangebiotech`
   - **Key password**: Create strong password

4. Select build variant: **release**
5. Click **Finish**

The signed APK will be in:
```
android/app/release/app-release.apk
```

### Step 5: Build App Bundle (for Google Play)
```bash
cd android
./gradlew bundleRelease
```

Output location:
```
android/app/build/outputs/bundle/release/app-release.aab
```

## Configuration

### App Identity
File: `capacitor.config.ts`

```typescript
{
  appId: 'com.orangebiotech.app',
  appName: 'Orange Biotech',
  webDir: 'dist'
}
```

### Android Manifest
File: `android/app/src/main/AndroidManifest.xml`

Configure:
- Permissions (camera, storage, notifications)
- App name
- App icon
- Splash screen

### App Icon
Replace icons in:
```
android/app/src/main/res/
├── mipmap-hdpi/
├── mipmap-mdpi/
├── mipmap-xhdpi/
├── mipmap-xxhdpi/
└── mipmap-xxxhdpi/
```

Use **Android Asset Studio** or online generators for all sizes.

### Splash Screen
Edit: `android/app/src/main/res/drawable/splash.xml`

## Testing

### On Emulator
1. Open Android Studio
2. Create/Start AVD (Android Virtual Device)
3. Run `npm run android:run`

### On Physical Device
1. Enable **Developer Options** on device
2. Enable **USB Debugging**
3. Connect device via USB
4. Run `npm run android:run`
5. Trust the computer on device

## Troubleshooting

### Build Fails
```bash
# Clean and rebuild
cd android
./gradlew clean
./gradlew assembleDebug
```

### Web Assets Not Updating
```bash
# Force sync
npm run build
npx cap sync android --force
```

### Gradle Issues
```bash
# Update Gradle wrapper
cd android
./gradlew wrapper --gradle-version=8.4
```

### App Won't Start
- Check `capacitor.config.ts` webDir points to `dist`
- Ensure `npm run build` completed successfully
- Check Android Logcat in Android Studio for errors

## Adding Native Features

### Example: Push Notifications

1. Install plugin:
```bash
npm install @capacitor/push-notifications
npx cap sync android
```

2. Use in code:
```typescript
import { PushNotifications } from '@capacitor/push-notifications';

await PushNotifications.requestPermissions();
```

### Available Capacitor Plugins
- `@capacitor/camera` - Camera access
- `@capacitor/filesystem` - File operations
- `@capacitor/push-notifications` - FCM notifications
- `@capacitor/geolocation` - GPS location
- `@capacitor/share` - Native sharing
- `@capacitor/splash-screen` - Splash screen control
- `@capacitor/status-bar` - Status bar styling

## API Configuration

The app connects to:
```
https://biostempharmaapp.bioversalremedies.com/wp-json/ogb/v1
```

All API endpoints remain the same as web version:
- `/cart` - Cart management
- `/cart/save` - Save cart
- `/po/request` - Purchase orders
- `/products` - Product listing

## Performance Optimizations

### Already Configured
✅ Viewport optimization for mobile
✅ HTTPS scheme for better performance
✅ Cleartext traffic allowed (for development)
✅ Mobile-specific meta tags
✅ No user scaling for native feel

### Recommended
- Enable ProGuard for release builds
- Optimize images in `public/`
- Use lazy loading for routes
- Implement offline support with service workers

## Deployment Checklist

- [ ] Update app version in `android/app/build.gradle`
- [ ] Change app name in `capacitor.config.ts`
- [ ] Replace app icons (all sizes)
- [ ] Configure splash screen
- [ ] Generate signed release APK/AAB
- [ ] Test on multiple devices
- [ ] Test API connectivity
- [ ] Test authentication flow
- [ ] Test cart and purchase order features
- [ ] Submit to Google Play Console

## App Store Submission

### Google Play Console
1. Create developer account ($25 one-time fee)
2. Create new app listing
3. Upload AAB file (not APK)
4. Fill out store listing:
   - Screenshots
   - App description
   - Privacy policy
   - Content rating
5. Set pricing (Free/Paid)
6. Submit for review

## Version Management

Update versions in:
1. `android/app/build.gradle`:
```gradle
versionCode 1
versionName "1.0.0"
```

2. `package.json`:
```json
"version": "1.0.0"
```

## Support

For Capacitor issues:
- Docs: https://capacitorjs.com/docs
- Forum: https://forum.ionicframework.com/c/capacitor

For Android issues:
- Android Docs: https://developer.android.com
- Stack Overflow: android tag

## Quick Reference

| Command | Purpose |
|---------|---------|
| `npm run build` | Build web assets |
| `npm run android:sync` | Sync web to Android |
| `npm run android:open` | Open Android Studio |
| `npm run android:run` | Run on device |
| `npm run android:build` | Build release APK |
| `npx cap sync` | Sync all platforms |
| `npx cap update` | Update Capacitor |

## Notes

- **WebView**: App runs in Android WebView (Chromium-based)
- **Performance**: Near-native for most use cases
- **Updates**: Update web code → rebuild → sync → test
- **APIs**: All WordPress REST APIs work as-is
- **Storage**: Uses WebView localStorage (same as web)
- **Authentication**: JWT tokens work identically

---

**Your web app is now an Android app!** 🎉

Use `npm run android:open` to get started.
