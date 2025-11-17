// Initialize default settings
browser.runtime.onInstalled.addListener(() => {
  browser.storage.local.get(['volume', 'applyToAll']).then(result => {
    if (result.volume === undefined) {
      browser.storage.local.set({ volume: 100 });
    }
    if (result.applyToAll === undefined) {
      browser.storage.local.set({ applyToAll: false });
    }
  });
});

// Apply saved volume to newly created/updated tabs
browser.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // Only act when the page has finished loading
  if (changeInfo.status === 'complete') {
    browser.storage.local.get(['volume', 'applyToAll']).then(result => {
      const volume = result.volume !== undefined ? result.volume : 100;
      const applyToAll = result.applyToAll !== undefined ? result.applyToAll : false;

      // If applyToAll is enabled, apply volume to the new tab
      if (applyToAll && tab.url && !tab.url.startsWith('about:') && !tab.url.startsWith('moz-extension:')) {
        browser.tabs.sendMessage(tabId, {
          action: 'setVolume',
          volume: volume / 100
        }).catch(err => {
          // Ignore errors for tabs that don't support content scripts
        });
      }
    });
  }
});

// Listen for storage changes and sync across tabs if applyToAll is enabled
browser.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.volume) {
    browser.storage.local.get('applyToAll').then(result => {
      if (result.applyToAll) {
        const newVolume = changes.volume.newValue;

        browser.tabs.query({}).then(tabs => {
          tabs.forEach(tab => {
            if (tab.url && !tab.url.startsWith('about:') && !tab.url.startsWith('moz-extension:')) {
              browser.tabs.sendMessage(tab.id, {
                action: 'setVolume',
                volume: newVolume / 100
              }).catch(err => {
                // Ignore errors
              });
            }
          });
        });
      }
    });
  }
});
