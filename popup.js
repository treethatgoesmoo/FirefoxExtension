// Get DOM elements
const volumeSlider = document.getElementById('volumeSlider');
const volumeValue = document.getElementById('volumeValue');
const applyToAllCheckbox = document.getElementById('applyToAll');
const presetButtons = document.querySelectorAll('.preset-btn');
const speedButtons = document.querySelectorAll('.speed-btn');
const statusDiv = document.getElementById('status');
const scopeDescription = document.getElementById('scopeDescription');
const toggleSection = document.querySelector('.toggle-section');

// Playback control buttons
const playPauseBtn = document.getElementById('playPause');
const stopBtn = document.getElementById('stop');
const skipBackwardBtn = document.getElementById('skipBackward');
const skipForwardBtn = document.getElementById('skipForward');
const playIcon = document.getElementById('playIcon');
const pauseIcon = document.getElementById('pauseIcon');

// Advanced control buttons
const fullscreenBtn = document.getElementById('fullscreen');
const pipBtn = document.getElementById('pip');
const restartBtn = document.getElementById('restart');

// Function to update scope UI
function updateScopeUI(applyToAll) {
  if (applyToAll) {
    scopeDescription.textContent = 'Currently: All tabs';
    toggleSection.classList.add('active');
  } else {
    scopeDescription.textContent = 'Currently: Active tab only';
    toggleSection.classList.remove('active');
  }
}

// Load saved settings
browser.storage.local.get(['volume', 'applyToAll', 'playbackSpeed']).then(result => {
  const savedVolume = result.volume !== undefined ? result.volume : 100;
  const savedApplyToAll = result.applyToAll !== undefined ? result.applyToAll : false;
  const savedSpeed = result.playbackSpeed !== undefined ? result.playbackSpeed : 1;

  volumeSlider.value = savedVolume;
  volumeValue.textContent = savedVolume + '%';
  applyToAllCheckbox.checked = savedApplyToAll;
  updateScopeUI(savedApplyToAll);

  // Set active speed button
  speedButtons.forEach(btn => {
    if (parseFloat(btn.dataset.speed) === savedSpeed) {
      btn.classList.add('active');
    }
  });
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

// Speed button handlers
speedButtons.forEach(button => {
  button.addEventListener('click', () => {
    const speed = parseFloat(button.dataset.speed);

    // Update active state
    speedButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    // Save and apply speed
    browser.storage.local.set({ playbackSpeed: speed });
    sendControlAction('setSpeed', { speed });
    showStatus(`Speed set to ${speed}x`);
  });
});

// Apply to all tabs checkbox
applyToAllCheckbox.addEventListener('change', (e) => {
  const applyToAll = e.target.checked;
  browser.storage.local.set({ applyToAll });
  updateScopeUI(applyToAll);

  // Show helpful message
  if (applyToAll) {
    showStatus('Controls now affect all tabs');
  } else {
    showStatus('Controls now affect active tab only');
  }

  // Reapply current volume and speed with new setting
  const volume = parseInt(volumeSlider.value);
  applyVolume(volume);

  browser.storage.local.get('playbackSpeed').then(result => {
    const speed = result.playbackSpeed !== undefined ? result.playbackSpeed : 1;
    sendControlAction('setSpeed', { speed });
  });
});

// Playback control handlers
playPauseBtn.addEventListener('click', () => {
  sendControlAction('playPause');
});

stopBtn.addEventListener('click', () => {
  sendControlAction('stop');
  showStatus('Stopped');
});

skipBackwardBtn.addEventListener('click', () => {
  sendControlAction('skip', { seconds: -10 });
  showStatus('Skipped -10s');
});

skipForwardBtn.addEventListener('click', () => {
  sendControlAction('skip', { seconds: 10 });
  showStatus('Skipped +10s');
});

// Advanced control handlers
fullscreenBtn.addEventListener('click', () => {
  sendControlAction('fullscreen');
  showStatus('Toggled fullscreen');
});

pipBtn.addEventListener('click', () => {
  sendControlAction('pip');
  showStatus('Picture-in-Picture requested');
});

restartBtn.addEventListener('click', () => {
  sendControlAction('restart');
  showStatus('Restarted');
});

// Listen for play/pause state updates from content script
browser.runtime.onMessage.addListener((message) => {
  if (message.action === 'updatePlayState') {
    if (message.isPlaying) {
      playIcon.style.display = 'none';
      pauseIcon.style.display = 'block';
    } else {
      playIcon.style.display = 'block';
      pauseIcon.style.display = 'none';
    }
  }
});

// Function to apply volume
function applyVolume(volume) {
  browser.storage.local.set({ volume });

  const applyToAll = applyToAllCheckbox.checked;

  if (applyToAll) {
    browser.tabs.query({}).then(tabs => {
      tabs.forEach(tab => {
        if (tab.url && !tab.url.startsWith('about:') && !tab.url.startsWith('moz-extension:')) {
          browser.tabs.sendMessage(tab.id, {
            action: 'setVolume',
            volume: volume / 100
          }).catch(() => {});
        }
      });
      showStatus(`Volume set to ${volume}% on all tabs`);
    });
  } else {
    browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
      if (tabs[0]) {
        browser.tabs.sendMessage(tabs[0].id, {
          action: 'setVolume',
          volume: volume / 100
        }).then(() => {
          showStatus(`Volume set to ${volume}%`);
        }).catch(() => {
          showStatus('Error: Could not apply volume to this page', true);
        });
      }
    });
  }
}

// Function to send control actions
function sendControlAction(action, data = {}) {
  const applyToAll = applyToAllCheckbox.checked;

  const message = { action, ...data };

  if (applyToAll) {
    browser.tabs.query({}).then(tabs => {
      tabs.forEach(tab => {
        if (tab.url && !tab.url.startsWith('about:') && !tab.url.startsWith('moz-extension:')) {
          browser.tabs.sendMessage(tab.id, message).catch(() => {});
        }
      });
    });
  } else {
    browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
      if (tabs[0]) {
        browser.tabs.sendMessage(tabs[0].id, message).catch(() => {
          if (action !== 'playPause') {
            showStatus('Error: Could not control media on this page', true);
          }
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
  }, 2000);
}

// Check play state on popup open
browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
  if (tabs[0]) {
    browser.tabs.sendMessage(tabs[0].id, { action: 'getPlayState' }).catch(() => {});
  }
});
