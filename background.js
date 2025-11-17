// Initialize default settings
browser.runtime.onInstalled.addListener(() => {
  browser.storage.local.get(['volume', 'applyToAll', 'playbackSpeed']).then(result => {
    if (result.volume === undefined) {
      browser.storage.local.set({ volume: 100 });
    }
    if (result.applyToAll === undefined) {
      browser.storage.local.set({ applyToAll: false });
    }
    if (result.playbackSpeed === undefined) {
      browser.storage.local.set({ playbackSpeed: 1 });
    }
  });
});

// Apply saved settings to newly created/updated tabs
browser.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // Only act when the page has finished loading
  if (changeInfo.status === 'complete') {
    browser.storage.local.get(['volume', 'applyToAll', 'playbackSpeed']).then(result => {
      const volume = result.volume !== undefined ? result.volume : 100;
      const applyToAll = result.applyToAll !== undefined ? result.applyToAll : false;
      const speed = result.playbackSpeed !== undefined ? result.playbackSpeed : 1;

      // If applyToAll is enabled, apply settings to the new tab
      if (applyToAll && tab.url && !tab.url.startsWith('about:') && !tab.url.startsWith('moz-extension:')) {
        browser.tabs.sendMessage(tabId, {
          action: 'setVolume',
          volume: volume / 100
        }).catch(() => {});

        browser.tabs.sendMessage(tabId, {
          action: 'setSpeed',
          speed: speed
        }).catch(() => {});
      }
    });
  }
});

// Listen for storage changes and sync across tabs if applyToAll is enabled
browser.storage.onChanged.addListener((changes, area) => {
  if (area === 'local') {
    browser.storage.local.get('applyToAll').then(result => {
      if (result.applyToAll) {
        browser.tabs.query({}).then(tabs => {
          tabs.forEach(tab => {
            if (tab.url && !tab.url.startsWith('about:') && !tab.url.startsWith('moz-extension:')) {
              // Sync volume changes
              if (changes.volume) {
                browser.tabs.sendMessage(tab.id, {
                  action: 'setVolume',
                  volume: changes.volume.newValue / 100
                }).catch(() => {});
              }

              // Sync playback speed changes
              if (changes.playbackSpeed) {
                browser.tabs.sendMessage(tab.id, {
                  action: 'setSpeed',
                  speed: changes.playbackSpeed.newValue
                }).catch(() => {});
              }
            }
          });
        });
      }
    });
  }
});

// Helper function to send command to active or all tabs
function sendCommandToTabs(action, data = {}) {
  browser.storage.local.get('applyToAll').then(result => {
    const applyToAll = result.applyToAll || false;
    const message = { action, ...data };

    if (applyToAll) {
      // Send to all tabs
      browser.tabs.query({}).then(tabs => {
        tabs.forEach(tab => {
          if (tab.url && !tab.url.startsWith('about:') && !tab.url.startsWith('moz-extension:')) {
            browser.tabs.sendMessage(tab.id, message).catch(() => {});
          }
        });
      });
    } else {
      // Send to active tab only
      browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
        if (tabs[0]) {
          browser.tabs.sendMessage(tabs[0].id, message).catch(() => {});
        }
      });
    }
  });
}

// Listen for keyboard commands
browser.commands.onCommand.addListener((command) => {
  switch (command) {
    case 'play-pause':
      sendCommandToTabs('playPause');
      break;

    case 'stop':
      sendCommandToTabs('stop');
      break;

    case 'skip-forward':
      sendCommandToTabs('skip', { seconds: 10 });
      break;

    case 'skip-backward':
      sendCommandToTabs('skip', { seconds: -10 });
      break;

    case 'volume-up':
      browser.storage.local.get('volume').then(result => {
        const currentVolume = result.volume || 100;
        const newVolume = Math.min(100, currentVolume + 10);
        browser.storage.local.set({ volume: newVolume });
        sendCommandToTabs('setVolume', { volume: newVolume / 100 });
      });
      break;

    case 'volume-down':
      browser.storage.local.get('volume').then(result => {
        const currentVolume = result.volume || 100;
        const newVolume = Math.max(0, currentVolume - 10);
        browser.storage.local.set({ volume: newVolume });
        sendCommandToTabs('setVolume', { volume: newVolume / 100 });
      });
      break;

    case 'mute':
      browser.storage.local.get('volume').then(result => {
        const currentVolume = result.volume || 100;
        let newVolume;

        // If currently muted (0) or very low, restore to 100%, otherwise mute
        if (currentVolume <= 5) {
          newVolume = result.previousVolume || 100;
        } else {
          browser.storage.local.set({ previousVolume: currentVolume });
          newVolume = 0;
        }

        browser.storage.local.set({ volume: newVolume });
        sendCommandToTabs('setVolume', { volume: newVolume / 100 });
      });
      break;

    case 'speed-increase':
      browser.storage.local.get('playbackSpeed').then(result => {
        const currentSpeed = result.playbackSpeed || 1;
        const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
        const currentIndex = speeds.findIndex(s => s >= currentSpeed);
        const newSpeed = speeds[Math.min(speeds.length - 1, currentIndex + 1)];
        browser.storage.local.set({ playbackSpeed: newSpeed });
        sendCommandToTabs('setSpeed', { speed: newSpeed });
      });
      break;

    case 'speed-decrease':
      browser.storage.local.get('playbackSpeed').then(result => {
        const currentSpeed = result.playbackSpeed || 1;
        const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];
        const currentIndex = speeds.findIndex(s => s >= currentSpeed);
        const newSpeed = speeds[Math.max(0, currentIndex - 1)];
        browser.storage.local.set({ playbackSpeed: newSpeed });
        sendCommandToTabs('setSpeed', { speed: newSpeed });
      });
      break;

    case 'fullscreen':
      sendCommandToTabs('fullscreen');
      break;
  }
});
