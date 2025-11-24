# Application Icons

This directory contains application icons for all supported platforms.

## Icon Requirements

### Browser
- **icon.png**: 512x512 pixels (recommended)
  - Location: `resources/icon/browser/icon.png`
  - Used as favicon and browser app icon

### Android
All Android icons should be square PNG images with transparent backgrounds.

- **ldpi.png**: 36x36 pixels
- **mdpi.png**: 48x48 pixels
- **hdpi.png**: 72x72 pixels
- **xhdpi.png**: 96x96 pixels
- **xxhdpi.png**: 144x144 pixels
- **xxxhdpi.png**: 192x192 pixels
- **adaptive-foreground.png**: 432x432 pixels (for adaptive icons)

Location: `resources/icon/android/`

### iOS
All iOS icons should be square PNG images without transparency (iOS will add rounded corners automatically).

- **icon-20.png**: 20x20 pixels (iPhone notification, 20pt)
- **icon-20@2x.png**: 40x40 pixels (iPhone notification, 20pt @2x)
- **icon-20@3x.png**: 60x60 pixels (iPhone notification, 20pt @3x)
- **icon-29.png**: 29x29 pixels (Settings, 29pt)
- **icon-29@2x.png**: 58x58 pixels (Settings, 29pt @2x)
- **icon-29@3x.png**: 87x87 pixels (Settings, 29pt @3x)
- **icon-40.png**: 40x40 pixels (Spotlight, 40pt)
- **icon-40@2x.png**: 80x80 pixels (Spotlight, 40pt @2x)
- **icon-40@3x.png**: 120x120 pixels (Spotlight, 40pt @3x)
- **icon-60@2x.png**: 120x120 pixels (iPhone App, 60pt @2x)
- **icon-60@3x.png**: 180x180 pixels (iPhone App, 60pt @3x)
- **icon-76.png**: 76x76 pixels (iPad App, 76pt)
- **icon-76@2x.png**: 152x152 pixels (iPad App, 76pt @2x)
- **icon-83.5@2x.png**: 167x167 pixels (iPad Pro App, 83.5pt @2x)
- **icon-1024.png**: 1024x1024 pixels (App Store)

Location: `resources/icon/ios/`

## Generating Icons

### Option 1: Using cordova-res (Recommended)

1. Create a source icon (1024x1024 PNG) named `icon.png` in the project root
2. Install cordova-res:
   ```bash
   npm install -g cordova-res
   ```
3. Run cordova-res:
   ```bash
   cordova-res
   ```
   This will automatically generate all required icon sizes and update config.xml.

### Option 2: Manual Creation

1. Create a master icon at 1024x1024 pixels
2. Use an image editor or online tool to generate all required sizes
3. Place each icon in the appropriate directory with the correct filename

### Option 3: Online Tools

You can use online tools like:
- [AppIcon.co](https://www.appicon.co/)
- [IconKitchen](https://icon.kitchen/)
- [MakeAppIcon](https://makeappicon.com/)

Upload your 1024x1024 source icon and download the generated icon sets.

## Notes

- All icons should be square
- Android icons can have transparent backgrounds
- iOS icons should NOT have transparency (use solid backgrounds)
- Icons will be automatically applied when you build the project
- After adding icons, run `cordova prepare` or rebuild your project

