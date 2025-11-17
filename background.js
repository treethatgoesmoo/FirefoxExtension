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
