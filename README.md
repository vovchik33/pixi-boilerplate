# Fifteen Puzzle

A mobile game application built with Apache Cordova, featuring a classic 15-puzzle sliding tile game.

## Prerequisites

- **Node.js** (v14 or higher) and **npm**
- **Apache Cordova CLI**: `npm install -g cordova`
- **For iOS development:**
  - macOS
  - Xcode (latest version recommended)
  - iOS SDK
  - CocoaPods (optional, for some plugins): `sudo gem install cocoapods`
  - Apple Developer Account (free or paid) for device deployment
- **For Android development:**
  - Android Studio
  - Android SDK
  - Java Development Kit (JDK)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd fifteen-puzzle
```

2. Install root dependencies:
```bash
npm install
```

3. Install UI dependencies:
```bash
cd ui
npm install
cd ..
```

4. Build the UI (required before running on any platform):
```bash
cd ui
npm run build
cd ..
```

## Building and Running

### Browser

The easiest way to test the app is in a browser:

```bash
# Build the UI first (if not already built)
cd ui
npm run build
cd ..

# Run in browser
cordova run browser
```

Or use the UI development server:
```bash
cd ui
npm run dev
```

### Android

#### Prerequisites Check
```bash
cordova requirements android
```

#### Build and Run

**On Emulator:**
```bash
# Build UI first
cd ui && npm run build && cd ..

# Run on Android emulator
cordova run android
```

**On Physical Device:**
1. Enable Developer Options on your Android device:
   - Go to Settings → About Phone
   - Tap "Build Number" 7 times
   - Go back to Settings → Developer Options
   - Enable "USB Debugging"

2. Connect your device via USB

3. Run:
```bash
# Build UI first
cd ui && npm run build && cd ..

# Run on connected device
cordova run android --device
```

**Build APK:**
```bash
cordova build android --release
# APK will be in: platforms/android/app/build/outputs/apk/release/
```

### iOS

#### Prerequisites Check
```bash
cordova requirements ios
```

#### Setup (First Time Only)

1. **Add your Apple ID to Xcode:**
   - Open Xcode
   - Go to **Xcode → Settings → Accounts**
   - Click the **"+"** button
   - Add your Apple ID

2. **Configure Code Signing:**
   - Open the project: `open platforms/ios/App.xcworkspace`
   - Select the **App** project in the left sidebar
   - Select the **App** target
   - Go to **Signing & Capabilities** tab
   - Check **"Automatically manage signing"**
   - Select your team from the dropdown

3. **Enable Developer Mode on iPhone (iOS 16+):**
   - On your iPhone: Settings → Privacy & Security → Developer Mode
   - Toggle **Developer Mode** ON
   - Restart your iPhone when prompted

#### Build and Run

**On Simulator:**
```bash
# Build UI first
cd ui && npm run build && cd ..

# List available simulators
xcrun simctl list devices

# Run on iOS simulator
cordova run ios --emulator
```

**On Physical Device:**
```bash
# Build UI first
cd ui && npm run build && cd ..

# Connect your iPhone via USB
# Run on connected device
cordova run ios --device
```

**First Time Device Setup:**
After installing on your iPhone for the first time:
1. Go to **Settings → General → VPN & Device Management** (or **Device Management**)
2. Tap on your developer account
3. Tap **"Trust [Your Name]"**
4. Confirm by tapping **"Trust"**
5. Launch the app from your home screen

**Build for Release:**
```bash
cordova build ios --release
# IPA will be in: platforms/ios/build/Release-iphoneos/
```

## Development

### UI Development

The UI is built with Vite and TypeScript. For development:

```bash
cd ui
npm run dev
```

This starts a development server with hot reload.

### Rebuilding After UI Changes

After making changes to the UI, rebuild before running on devices:

```bash
cd ui
npm run build
cd ..
```

Then run the app on your desired platform.

## Project Structure

```
fifteen-puzzle/
├── config.xml          # Cordova configuration
├── package.json        # Root dependencies
├── www/                # Built web assets (generated)
├── platforms/          # Platform-specific code (generated)
│   ├── android/
│   ├── ios/
│   └── browser/
└── ui/                  # UI source code
    ├── src/
    ├── package.json
    └── vite.config.ts
```

## Troubleshooting

### iOS Issues

**"Signing requires a development team"**
- Add your Apple ID in Xcode Settings → Accounts
- Configure signing in Xcode project settings

**"Developer Mode disabled"**
- Enable Developer Mode: Settings → Privacy & Security → Developer Mode

**"Untrusted Developer"**
- Trust the developer: Settings → General → VPN & Device Management

### Android Issues

**"SDK location not found"**
- Set ANDROID_HOME environment variable
- Or configure SDK location in Android Studio

**Build fails**
- Run `cordova requirements android` to check prerequisites
- Ensure Android SDK and build tools are installed

### General Issues

**"Current working directory is not a Cordova-based project"**
- Ensure `www/` directory exists (build UI first)
- Ensure `platforms/` directory exists (add platforms)

**UI changes not appearing**
- Rebuild the UI: `cd ui && npm run build && cd ..`
- Rebuild the platform: `cordova build <platform>`

## Building for Production

### Android
```bash
cordova build android --release
# Sign the APK if needed for Play Store distribution
```

### iOS
```bash
cordova build ios --release
# Use Xcode to archive and submit to App Store
```

## License

Apache-2.0

