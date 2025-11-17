// Get DOM elements
const volumeSlider = document.getElementById('volumeSlider');
const volumeValue = document.getElementById('volumeValue');
const applyToAllCheckbox = document.getElementById('applyToAll');
const presetButtons = document.querySelectorAll('.preset-btn');
const statusDiv = document.getElementById('status');

// Load saved settings
browser.storage.local.get(['volume', 'applyToAll']).then(result => {
  const savedVolume = result.volume !== undefined ? result.volume : 100;
  const savedApplyToAll = result.applyToAll !== undefined ? result.applyToAll : false;

  volumeSlider.value = savedVolume;
  volumeValue.textContent = savedVolume + '%';
  applyToAllCheckbox.checked = savedApplyToAll;
});

// Update volume display when slider changes
volumeSlider.addEventListener('input', (e) => {
  const volume = e.target.value;
  volumeValue.textContent = volume + '%';
});

// Apply volume when slider is released
volumeSlider.addEventListener('change', (e) => {
  const volume = parseInt(e.target.value);
  applyVolume(volume);
});

// Preset button handlers
presetButtons.forEach(button => {
  button.addEventListener('click', () => {
    const volume = parseInt(button.dataset.volume);
    volumeSlider.value = volume;
    volumeValue.textContent = volume + '%';
    applyVolume(volume);
  });
});

// Apply to all tabs checkbox
applyToAllCheckbox.addEventListener('change', (e) => {
  const applyToAll = e.target.checked;
  browser.storage.local.set({ applyToAll });

  // Reapply current volume with new setting
  const volume = parseInt(volumeSlider.value);
  applyVolume(volume);
});

// Function to apply volume
function applyVolume(volume) {
  // Save volume to storage
  browser.storage.local.set({ volume });

  const applyToAll = applyToAllCheckbox.checked;

  if (applyToAll) {
    // Apply to all tabs
    browser.tabs.query({}).then(tabs => {
      tabs.forEach(tab => {
        if (tab.url && !tab.url.startsWith('about:') && !tab.url.startsWith('moz-extension:')) {
          browser.tabs.sendMessage(tab.id, {
            action: 'setVolume',
            volume: volume / 100
          }).catch(err => {
            // Ignore errors for tabs that don't have the content script
          });
        }
      });
      showStatus(`Volume set to ${volume}% on all tabs`);
    });
  } else {
    // Apply to current tab only
    browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
      if (tabs[0]) {
        browser.tabs.sendMessage(tabs[0].id, {
          action: 'setVolume',
          volume: volume / 100
        }).then(() => {
          showStatus(`Volume set to ${volume}%`);
        }).catch(err => {
          showStatus('Error: Could not apply volume to this page', true);
        });
      }
    });
  }
}

// Show status message
function showStatus(message, isError = false) {
  statusDiv.textContent = message;
  statusDiv.className = 'status ' + (isError ? 'error' : 'success');

  setTimeout(() => {
    statusDiv.textContent = '';
    statusDiv.className = 'status';
  }, 3000);
}
