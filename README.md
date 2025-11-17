# Browser Volume Control

A Firefox extension that allows you to control the volume of all audio and video elements on web pages.

## Features

- Control volume with a simple slider interface
- Preset buttons for quick volume adjustments (Mute, 50%, 75%, 100%)
- Apply volume control to current tab or all tabs
- Automatically applies volume to newly loaded media
- Works with both standard HTML5 audio/video elements and Web Audio API
- Volume settings are saved and persist across browser sessions

## Installation

### From Source (Developer Mode)

1. Clone or download this repository
2. Open Firefox and navigate to `about:debugging`
3. Click "This Firefox" in the left sidebar
4. Click "Load Temporary Add-on"
5. Navigate to the extension directory and select the `manifest.json` file
6. The extension will now be loaded and active

### For Development

The extension will remain active until you restart Firefox when loaded as a temporary add-on. For permanent installation during development, you can:

1. Package the extension as an .xpi file
2. Sign it through Mozilla's Add-on Developer Hub
3. Install the signed .xpi file

## Usage

1. Click the extension icon in the Firefox toolbar
2. Use the slider to adjust volume (0-100%)
3. Or click one of the preset buttons for quick adjustments
4. Toggle "Apply to all tabs" to control volume across all browser tabs
5. Volume settings are automatically saved

## How It Works

The extension uses three main components:

- **Content Script** (`content.js`): Injected into all web pages to control audio/video elements and Web Audio API
- **Popup UI** (`popup.html`, `popup.js`, `popup.css`): Provides the user interface for volume control
- **Background Script** (`background.js`): Manages settings and synchronization across tabs

The extension can control:
- HTML5 `<audio>` and `<video>` elements
- Web Audio API contexts
- Dynamically created media elements

## Permissions

The extension requires the following permissions:

- `activeTab`: To control volume on the current tab
- `storage`: To save volume preferences
- `tabs`: To apply volume settings across multiple tabs
- `<all_urls>`: To inject content scripts into all web pages

## Privacy

This extension:
- Does not collect any user data
- Does not make any external network requests
- Only stores volume preferences locally in your browser
- Does not track your browsing activity

## Development

### File Structure

```
FirefoxExtension/
├── manifest.json          # Extension configuration
├── popup.html            # Popup UI structure
├── popup.css             # Popup styling
├── popup.js              # Popup logic
├── content.js            # Content script for volume control
├── background.js         # Background script for state management
├── icons/
│   └── icon.svg          # Extension icon
└── README.md             # This file
```

### Building

No build process is required. The extension can be loaded directly from the source files.

## License

MIT License - Feel free to use and modify as needed.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## Known Limitations

- Cannot control volume on Firefox's internal pages (about:*, moz-extension:*)
- Some websites may use custom audio implementations that aren't fully compatible
- Volume control for Web Audio API requires the audio context to be created after the extension loads

## Troubleshooting

**Volume control doesn't work on a specific site:**
- Try reloading the page after setting the volume
- Some sites may use custom audio players that aren't compatible
- Check if the site uses Flash or other non-HTML5 audio technologies

**Extension icon doesn't appear:**
- Make sure the extension is properly loaded in about:debugging
- Check browser console for any errors

**Settings not saving:**
- Check if Firefox has storage permissions enabled for extensions
- Try reinstalling the extension
