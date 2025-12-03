# Delayn't Assets

This folder contains all the visual assets for the app.

## Required Assets

Before publishing to the App Store, you need to generate PNG versions of the SVG files:

### Icon Files
- `icon.png` - 1024x1024 (App icon)
- `adaptive-icon.png` - 1024x1024 (Android adaptive icon foreground)
- `favicon.png` - 48x48 (Web favicon)
- `notification-icon.png` - 96x96 (Push notification icon)

### Splash Screen
- `splash.png` - 1284x2778 (Splash screen)

## Generating PNGs from SVGs

You can use any of these methods:

### Option 1: Using an online converter
1. Go to https://svgtopng.com/
2. Upload the SVG files
3. Set the dimensions
4. Download the PNG

### Option 2: Using ImageMagick (command line)
```bash
# Install ImageMagick
brew install imagemagick

# Convert icon
convert -background none -density 300 icon.svg -resize 1024x1024 icon.png
convert -background none -density 300 icon.svg -resize 1024x1024 adaptive-icon.png
convert -background none -density 300 icon.svg -resize 48x48 favicon.png
convert -background none -density 300 icon.svg -resize 96x96 notification-icon.png

# Convert splash
convert -background none -density 300 splash.svg splash.png
```

### Option 3: Using Figma or Sketch
1. Import the SVG files
2. Export as PNG at the required sizes

## Color Palette

The app uses a sunrise-inspired color palette:

- **Primary Orange**: #FF6B35
- **Secondary Pink**: #FF4D7D  
- **Accent Gold**: #FFC233
- **Success Green**: #10B981
- **Background Light**: #FFFBF7

## App Store Requirements

For iOS App Store submission, you'll also need:
- App screenshots (various device sizes)
- App Preview video (optional)
- App icon without transparency
