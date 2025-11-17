# Universal Media Control

A powerful Firefox extension that gives you complete control over all audio and video players on web pages. Control playback, volume, speed, and more from a single unified interface.

## Features

### Playback Controls
- **Play/Pause**: Toggle playback for all media on the page
- **Stop**: Stop all media and reset to the beginning
- **Skip Forward/Backward**: Jump 10 seconds forward or backward
- **Restart**: Restart media from the beginning

### Volume Control
- **Volume Slider**: Precise control from 0-100%
- **Quick Presets**: Instant access to Mute, 50%, 75%, and 100% volume
- **Works with all audio sources**: HTML5 audio/video and Web Audio API

### Playback Speed
- **Speed Control**: Adjust playback speed from 0.5x to 2x
- **6 Speed Options**: 0.5x, 0.75x, 1x (normal), 1.25x, 1.5x, 2x
- **Perfect for**: Videos, podcasts, tutorials, and music

### Advanced Features
- **Fullscreen**: Toggle fullscreen mode for video players
- **Picture-in-Picture**: Enable PiP mode to watch videos while browsing
- **Keyboard Shortcuts**: Full keyboard control for all features
- **Apply to All Tabs**: Control media across all browser tabs simultaneously
- **Persistent Settings**: All settings are saved and restored across sessions
- **Real-time Updates**: Play/pause icon updates automatically
- **Universal Compatibility**: Works with YouTube, Netflix, Spotify, and virtually all web players

## Installation

### From Source (Developer Mode)

1. Clone or download this repository
2. Open Firefox and navigate to `about:debugging`
3. Click "This Firefox" in the left sidebar
4. Click "Load Temporary Add-on"
5. Navigate to the extension directory and select the `manifest.json` file
6. The extension will now be loaded and active

### For Permanent Installation

1. Package the extension as an .xpi file
2. Sign it through Mozilla's Add-on Developer Hub
3. Install the signed .xpi file

## Usage

### Basic Controls

1. **Open the Extension**: Click the extension icon in the Firefox toolbar
2. **Control Playback**: Use the play/pause, stop, or skip buttons
3. **Adjust Volume**: Move the slider or click preset buttons
4. **Change Speed**: Click any speed button to adjust playback rate
5. **Advanced Options**: Use fullscreen, PiP, or restart as needed

### Apply to All Tabs

Enable the "Apply to all tabs" checkbox to:
- Control media across all open tabs
- Apply volume settings to every tab
- Synchronize playback speed everywhere
- Manage all your media from one place

### Keyboard Shortcuts

All controls are accessible via keyboard shortcuts (works even when popup is closed):

#### Playback Controls
- **Ctrl+Shift+P**: Play/Pause
- **Ctrl+Shift+S**: Stop
- **Ctrl+Shift+Left**: Skip backward 10 seconds
- **Ctrl+Shift+Right**: Skip forward 10 seconds

#### Volume Controls
- **Ctrl+Shift+Up**: Volume up 10%
- **Ctrl+Shift+Down**: Volume down 10%
- **Ctrl+Shift+M**: Mute/Unmute

#### Speed Controls
- **Ctrl+Shift+Comma**: Decrease playback speed
- **Ctrl+Shift+Period**: Increase playback speed

#### Advanced
- **Ctrl+Shift+F**: Toggle fullscreen

**Note**: You can customize these shortcuts in Firefox by going to `about:addons`, clicking the gear icon, and selecting "Manage Extension Shortcuts"

## How It Works

The extension uses three main components:

### Content Script (`content.js`)
- Injected into all web pages
- Controls HTML5 `<audio>` and `<video>` elements
- Intercepts Web Audio API for advanced audio control
- Monitors playback state and syncs with popup
- Automatically applies settings to dynamically loaded media

### Popup UI (`popup.html`, `popup.js`, `popup.css`)
- Provides the user interface for all controls
- Displays current playback state
- Communicates with content scripts via messaging
- Saves user preferences to browser storage

### Background Script (`background.js`)
- Manages settings and state
- Synchronizes settings across tabs when "Apply to all tabs" is enabled
- Initializes default settings on first install
- Applies saved settings to newly opened tabs

## Permissions

The extension requires the following permissions:

- **activeTab**: Control media on the current tab
- **storage**: Save volume, speed, and other preferences
- **tabs**: Apply settings across multiple tabs
- **<all_urls>**: Inject content scripts into all web pages

## Privacy

This extension:
- **Does not collect any user data**
- **Does not make any external network requests**
- **Only stores preferences locally** in your browser
- **Does not track your browsing activity**
- **Does not access page content** beyond media elements

## Compatibility

### Works With
- YouTube, Vimeo, Dailymotion
- Netflix, Hulu, Disney+, Prime Video
- Spotify Web Player, SoundCloud, Bandcamp
- Twitter/X videos, Facebook videos
- HTML5 video and audio players
- Web Audio API applications
- Almost any web-based media player

### Limitations
- Cannot control Firefox internal pages (about:*, moz-extension:*)
- Some sites with custom players may have limited compatibility
- Picture-in-Picture requires browser support
- Fullscreen requires user interaction on some sites

## Development

### File Structure

```
FirefoxExtension/
├── manifest.json          # Extension configuration
├── popup.html            # Popup UI structure
├── popup.css             # Popup styling
├── popup.js              # Popup logic and event handlers
├── content.js            # Content script for media control
├── background.js         # Background script for state management
├── icons/
│   └── icon.svg          # Extension icon
└── README.md             # This file
```

### Building

No build process is required. The extension can be loaded directly from source files.

### Testing

1. Load the extension in Firefox
2. Navigate to any page with media (e.g., YouTube)
3. Click the extension icon
4. Test all controls:
   - Play/pause functionality
   - Volume adjustment
   - Speed control
   - Skip forward/backward
   - Advanced features (fullscreen, PiP, restart)
5. Test "Apply to all tabs" with multiple tabs open

## Troubleshooting

### Controls don't work on a specific site
- Try reloading the page after setting the controls
- Some sites use custom players that may not be fully compatible
- Check browser console for any errors

### Extension icon doesn't appear
- Ensure the extension is properly loaded in `about:debugging`
- Check that all files are in the correct locations
- Look for errors in the browser console

### Settings not saving
- Verify Firefox has storage permissions enabled for extensions
- Try reinstalling the extension
- Check available storage space

### Picture-in-Picture doesn't work
- Ensure your browser supports PiP (Firefox 69+)
- Some sites may block PiP functionality
- Try playing the video first, then enable PiP

### Play/pause icon doesn't update
- This is normal if the popup was closed
- The icon updates when the popup is open
- Functionality still works regardless of icon state

### Keyboard shortcuts don't work
- Ensure the extension is properly installed
- Check for conflicting shortcuts in Firefox (`about:addons` > Manage Extension Shortcuts)
- Some websites may override keyboard shortcuts
- Try customizing the shortcuts to avoid conflicts

## Version History

### Version 2.1.0
- Added comprehensive keyboard shortcuts for all controls
- Volume up/down, mute, speed control via keyboard
- Play/pause, skip, fullscreen accessible via hotkeys
- Keyboard hints displayed in popup UI
- Shortcuts customizable in Firefox settings
- Smart mute/unmute with volume memory

### Version 2.0.0
- Added complete playback controls (play, pause, stop, skip)
- Added playback speed control (0.5x - 2x)
- Added fullscreen toggle
- Added picture-in-picture support
- Added restart functionality
- Improved UI with sections and better organization
- Real-time play/pause state updates
- Enhanced media element detection

### Version 1.0.0
- Initial release
- Volume control with slider
- Volume presets
- Apply to all tabs option
- Web Audio API support

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

### Ideas for Future Features
- Custom keyboard shortcuts
- Volume boost beyond 100%
- Loop control
- Seek bar for precise navigation
- Playlist controls
- Audio equalizer
- Video effects (brightness, contrast)

## License

MIT License - Feel free to use and modify as needed.

## Support

If you encounter any issues or have questions:
1. Check the Troubleshooting section above
2. Look for similar issues in the repository
3. Create a new issue with details about your problem

## Acknowledgments

Built with modern web technologies and the Firefox WebExtensions API.
