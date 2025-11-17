// Store current settings
let currentVolume = 1.0;
let currentSpeed = 1.0;

// Initialize: Load saved settings and apply them
browser.storage.local.get(['volume', 'playbackSpeed']).then(result => {
  if (result.volume !== undefined) {
    currentVolume = result.volume / 100;
  }
  if (result.playbackSpeed !== undefined) {
    currentSpeed = result.playbackSpeed;
  }
  applySettingsToAll();
});

// Listen for messages from popup
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'setVolume':
      currentVolume = message.volume;
      applyVolumeToAll();
      sendResponse({ success: true });
      break;

    case 'setSpeed':
      currentSpeed = message.speed;
      applySpeedToAll();
      sendResponse({ success: true });
      break;

    case 'playPause':
      togglePlayPause();
      sendResponse({ success: true });
      break;

    case 'stop':
      stopAllMedia();
      sendResponse({ success: true });
      break;

    case 'skip':
      skipTime(message.seconds);
      sendResponse({ success: true });
      break;

    case 'fullscreen':
      toggleFullscreen();
      sendResponse({ success: true });
      break;

    case 'pip':
      enablePictureInPicture();
      sendResponse({ success: true });
      break;

    case 'restart':
      restartMedia();
      sendResponse({ success: true });
      break;

    case 'getPlayState':
      const isPlaying = checkIfPlaying();
      browser.runtime.sendMessage({
        action: 'updatePlayState',
        isPlaying
      });
      sendResponse({ isPlaying });
      break;
  }
  return true;
});

// Function to check if any media is playing
function checkIfPlaying() {
  const mediaElements = document.querySelectorAll('audio, video');
  for (let element of mediaElements) {
    if (!element.paused) {
      return true;
    }
  }
  return false;
}

// Function to apply volume to an element
function applyVolumeToElement(element) {
  if (element && typeof element.volume === 'number') {
    element.volume = currentVolume;
  }
}

// Function to apply speed to an element
function applySpeedToElement(element) {
  if (element && typeof element.playbackRate === 'number') {
    try {
      element.playbackRate = currentSpeed;
    } catch (e) {
      // Some elements might not support playback rate changes
    }
  }
}

// Function to apply all settings to an element
function applySettingsToElement(element) {
  applyVolumeToElement(element);
  applySpeedToElement(element);
}

// Function to apply volume to all audio/video elements
function applyVolumeToAll() {
  const mediaElements = document.querySelectorAll('audio, video');
  mediaElements.forEach(element => {
    applyVolumeToElement(element);
  });
}

// Function to apply speed to all audio/video elements
function applySpeedToAll() {
  const mediaElements = document.querySelectorAll('audio, video');
  mediaElements.forEach(element => {
    applySpeedToElement(element);
  });
}

// Function to apply all settings to all elements
function applySettingsToAll() {
  const mediaElements = document.querySelectorAll('audio, video');
  mediaElements.forEach(element => {
    applySettingsToElement(element);
  });
}

// Function to toggle play/pause
function togglePlayPause() {
  const mediaElements = document.querySelectorAll('audio, video');
  let foundPlaying = false;

  // Check if any media is playing
  for (let element of mediaElements) {
    if (!element.paused) {
      foundPlaying = true;
      break;
    }
  }

  // If any is playing, pause all. Otherwise, play all
  mediaElements.forEach(element => {
    try {
      if (foundPlaying) {
        element.pause();
      } else {
        element.play().catch(() => {
          // Autoplay might be blocked, ignore error
        });
      }
    } catch (e) {
      // Ignore errors
    }
  });

  // Update popup icon
  setTimeout(() => {
    const isPlaying = checkIfPlaying();
    browser.runtime.sendMessage({
      action: 'updatePlayState',
      isPlaying
    });
  }, 100);
}

// Function to stop all media
function stopAllMedia() {
  const mediaElements = document.querySelectorAll('audio, video');
  mediaElements.forEach(element => {
    try {
      element.pause();
      element.currentTime = 0;
    } catch (e) {
      // Ignore errors
    }
  });

  // Update popup icon
  browser.runtime.sendMessage({
    action: 'updatePlayState',
    isPlaying: false
  });
}

// Function to skip time
function skipTime(seconds) {
  const mediaElements = document.querySelectorAll('audio, video');
  mediaElements.forEach(element => {
    try {
      element.currentTime = Math.max(0, element.currentTime + seconds);
    } catch (e) {
      // Ignore errors
    }
  });
}

// Function to toggle fullscreen
function toggleFullscreen() {
  const videoElements = document.querySelectorAll('video');

  if (videoElements.length === 0) return;

  // Try to find the largest or currently playing video
  let targetVideo = videoElements[0];

  for (let video of videoElements) {
    if (!video.paused) {
      targetVideo = video;
      break;
    }
  }

  // If not in fullscreen, request it
  if (!document.fullscreenElement) {
    if (targetVideo.requestFullscreen) {
      targetVideo.requestFullscreen().catch(() => {});
    } else if (targetVideo.webkitRequestFullscreen) {
      targetVideo.webkitRequestFullscreen();
    } else if (targetVideo.mozRequestFullScreen) {
      targetVideo.mozRequestFullScreen();
    }
  } else {
    // Exit fullscreen
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen();
    }
  }
}

// Function to enable picture-in-picture
function enablePictureInPicture() {
  const videoElements = document.querySelectorAll('video');

  if (videoElements.length === 0) return;

  // Try to find the largest or currently playing video
  let targetVideo = videoElements[0];

  for (let video of videoElements) {
    if (!video.paused) {
      targetVideo = video;
      break;
    }
  }

  // Request picture-in-picture
  if (document.pictureInPictureEnabled && targetVideo.requestPictureInPicture) {
    targetVideo.requestPictureInPicture().catch(() => {
      // PiP might not be available
    });
  }
}

// Function to restart media
function restartMedia() {
  const mediaElements = document.querySelectorAll('audio, video');
  mediaElements.forEach(element => {
    try {
      element.currentTime = 0;
      element.play().catch(() => {});
    } catch (e) {
      // Ignore errors
    }
  });

  // Update popup icon
  setTimeout(() => {
    browser.runtime.sendMessage({
      action: 'updatePlayState',
      isPlaying: true
    });
  }, 100);
}

// Watch for new audio/video elements being added to the page
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (node.nodeType === 1) {
        if (node.tagName === 'AUDIO' || node.tagName === 'VIDEO') {
          applySettingsToElement(node);

          // Listen for play/pause events
          node.addEventListener('play', updatePlayState);
          node.addEventListener('pause', updatePlayState);
        }

        if (node.querySelectorAll) {
          const mediaElements = node.querySelectorAll('audio, video');
          mediaElements.forEach(element => {
            applySettingsToElement(element);

            // Listen for play/pause events
            element.addEventListener('play', updatePlayState);
            element.addEventListener('pause', updatePlayState);
          });
        }
      }
    });
  });
});

// Function to update play state in popup
function updatePlayState() {
  const isPlaying = checkIfPlaying();
  browser.runtime.sendMessage({
    action: 'updatePlayState',
    isPlaying
  }).catch(() => {
    // Popup might not be open
  });
}

// Listen for play/pause events on existing elements
document.addEventListener('DOMContentLoaded', () => {
  const mediaElements = document.querySelectorAll('audio, video');
  mediaElements.forEach(element => {
    element.addEventListener('play', updatePlayState);
    element.addEventListener('pause', updatePlayState);
  });
});

// Start observing the document for changes
observer.observe(document.documentElement, {
  childList: true,
  subtree: true
});

// Intercept Web Audio API (for more advanced audio control)
if (window.AudioContext || window.webkitAudioContext) {
  const OriginalAudioContext = window.AudioContext || window.webkitAudioContext;

  const AudioContextWrapper = function() {
    const context = new OriginalAudioContext(...arguments);
    const originalCreateGain = context.createGain.bind(context);

    // Create a master gain node
    const masterGain = originalCreateGain();
    masterGain.gain.value = currentVolume;
    masterGain.connect(context.destination);

    // Store reference to update volume later
    if (!window.__volumeControlGainNodes) {
      window.__volumeControlGainNodes = [];
    }
    window.__volumeControlGainNodes.push(masterGain);

    // Override destination to route through our gain node
    Object.defineProperty(context, 'destination', {
      get: function() {
        return masterGain;
      },
      configurable: true
    });

    return context;
  };

  AudioContextWrapper.prototype = OriginalAudioContext.prototype;

  if (window.AudioContext) {
    window.AudioContext = AudioContextWrapper;
  }
  if (window.webkitAudioContext) {
    window.webkitAudioContext = AudioContextWrapper;
  }

  // Listen for volume changes to update Web Audio API gain nodes
  browser.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes.volume) {
      currentVolume = changes.volume.newValue / 100;

      // Update all existing gain nodes
      if (window.__volumeControlGainNodes) {
        window.__volumeControlGainNodes.forEach(gainNode => {
          if (gainNode.gain) {
            gainNode.gain.value = currentVolume;
          }
        });
      }

      applyVolumeToAll();
    }

    if (area === 'local' && changes.playbackSpeed) {
      currentSpeed = changes.playbackSpeed.newValue;
      applySpeedToAll();
    }
  });
}

// Apply settings to any elements that might already exist
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    applySettingsToAll();

    // Add event listeners to existing elements
    const mediaElements = document.querySelectorAll('audio, video');
    mediaElements.forEach(element => {
      element.addEventListener('play', updatePlayState);
      element.addEventListener('pause', updatePlayState);
    });
  });
} else {
  applySettingsToAll();

  // Add event listeners to existing elements
  const mediaElements = document.querySelectorAll('audio, video');
  mediaElements.forEach(element => {
    element.addEventListener('play', updatePlayState);
    element.addEventListener('pause', updatePlayState);
  });
}

// Reapply settings periodically to catch dynamically created elements
setInterval(applySettingsToAll, 1000);
