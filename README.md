# Pixi Boilerplate

A mobile game application built with Apache Cordova, featuring a classic 15-puzzle sliding tile game.

## Prerequisites

### Required for All Platforms

#### Node.js and npm
- **Installation:**
  - Download from [nodejs.org](https://nodejs.org/)
  - Or use a package manager:
    - **macOS (Homebrew):** `brew install node`
    - **macOS (MacPorts):** `sudo port install nodejs18`
    - **Linux (Ubuntu/Debian):** `sudo apt-get install nodejs npm`
    - **Linux (Fedora):** `sudo dnf install nodejs npm`
    - **Windows:** Download installer from nodejs.org
- **Verify installation:**
  ```bash
  node --version  # Should be v14 or higher
  npm --version
  ```

#### Apache Cordova CLI
- **Installation:**
  ```bash
  npm install -g cordova
  ```
- **Verify installation:**
  ```bash
  cordova --version
  ```

### iOS Development Prerequisites

#### macOS
- Required: iOS development can only be done on macOS
- macOS 10.15 (Catalina) or later recommended

#### Xcode
- **Installation:**
  1. Open the Mac App Store
  2. Search for "Xcode"
  3. Click "Get" or "Install"
  4. After installation, open Xcode and accept the license agreement
  5. Install additional components when prompted
- **Command Line Tools:**
  ```bash
  xcode-select --install
  ```
- **Verify installation:**
  ```bash
  xcodebuild -version
  ```

#### iOS SDK
- Included with Xcode installation
- No separate installation needed

#### CocoaPods (Optional but Recommended)
- **Installation:**
  ```bash
  sudo gem install cocoapods
  ```
- **If you get permission errors, use:**
  ```bash
  sudo gem install cocoapods -n /usr/local/bin
  ```
- **Verify installation:**
  ```bash
  pod --version
  ```
- **Note:** CocoaPods is required for some Cordova plugins

#### Apple Developer Account
- **Free Account (Personal Team):**
  - Go to [developer.apple.com](https://developer.apple.com)
  - Sign in with your Apple ID
  - Accept the developer agreement
  - Free accounts can deploy to your own devices
- **Paid Account ($99/year):**
  - Required for App Store distribution
  - Includes additional capabilities
- **Setup in Xcode:**
  1. Open Xcode → Settings → Accounts
  2. Click "+" → Add Apple ID
  3. Enter your Apple ID credentials

#### ios-deploy (Optional, for command-line deployment)
- **Installation:**
  ```bash
  npm install -g ios-deploy
  ```
- **Verify installation:**
  ```bash
  ios-deploy --version
  ```

### Android Development Prerequisites

#### Java Development Kit (JDK)
- **Installation:**
  - **macOS (Homebrew):**
    ```bash
    brew install openjdk@17
    ```
  - **macOS (Manual):**
    - Download from [Oracle](https://www.oracle.com/java/technologies/downloads/) or [Adoptium](https://adoptium.net/)
    - Install the .dmg package
  - **Linux (Ubuntu/Debian):**
    ```bash
    sudo apt-get install openjdk-17-jdk
    ```
  - **Linux (Fedora):**
    ```bash
    sudo dnf install java-17-openjdk-devel
    ```
  - **Windows:**
    - Download from [Oracle](https://www.oracle.com/java/technologies/downloads/) or [Adoptium](https://adoptium.net/)
    - Run the installer
    - Set JAVA_HOME environment variable
- **Verify installation:**
  ```bash
  java -version
  javac -version
  ```
- **Set JAVA_HOME (if needed):**
  - **macOS/Linux:** Add to `~/.zshrc` or `~/.bashrc`:
    ```bash
    export JAVA_HOME=$(/usr/libexec/java_home -v 17)
    ```
  - **Windows:** Set in System Environment Variables

#### Android Studio
- **Installation:**
  1. Download from [developer.android.com/studio](https://developer.android.com/studio)
  2. Run the installer
  3. Follow the setup wizard
  4. Install Android SDK components when prompted
- **Initial Setup:**
  1. Open Android Studio
  2. Go to **Tools → SDK Manager**
  3. Install:
     - Android SDK Platform (latest version)
     - Android SDK Build-Tools
     - Android SDK Platform-Tools
     - Android Emulator (optional, for testing)

#### Android SDK
- **Installation:**
  - Included with Android Studio
  - Or install standalone from [developer.android.com/studio#command-tools](https://developer.android.com/studio#command-tools)
- **Set ANDROID_HOME environment variable:**
  - **macOS/Linux:** Add to `~/.zshrc` or `~/.bashrc`:
    ```bash
    export ANDROID_HOME=$HOME/Library/Android/sdk
    export PATH=$PATH:$ANDROID_HOME/tools
    export PATH=$PATH:$ANDROID_HOME/platform-tools
    ```
  - **Windows:** Set in System Environment Variables:
    - Variable: `ANDROID_HOME`
    - Value: `C:\Users\YourUsername\AppData\Local\Android\Sdk`
    - Add to PATH: `%ANDROID_HOME%\tools` and `%ANDROID_HOME%\platform-tools`
- **Verify installation:**
  ```bash
  echo $ANDROID_HOME  # macOS/Linux
  adb version
  ```

#### Android SDK Command Line Tools (Alternative)
- If you prefer not to use Android Studio:
  ```bash
  # Download from developer.android.com/studio#command-tools
  # Extract and set ANDROID_HOME to the extracted directory
  ```

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd pixi-boilerplate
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
pixi-boilerplate/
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

