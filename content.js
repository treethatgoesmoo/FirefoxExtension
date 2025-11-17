// Store current volume level
let currentVolume = 1.0;

// Initialize: Load saved volume and apply it
browser.storage.local.get(['volume']).then(result => {
  if (result.volume !== undefined) {
    currentVolume = result.volume / 100;
    applyVolumeToAll();
  }
});

// Listen for messages from popup
browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'setVolume') {
    currentVolume = message.volume;
    applyVolumeToAll();
    sendResponse({ success: true });
  }
  return true;
});

// Function to apply volume to an element
function applyVolumeToElement(element) {
  if (element && typeof element.volume === 'number') {
    element.volume = currentVolume;
  }
}

// Function to apply volume to all audio/video elements
function applyVolumeToAll() {
  // Apply to existing audio and video elements
  const audioElements = document.querySelectorAll('audio, video');
  audioElements.forEach(element => {
    applyVolumeToElement(element);
  });
}

// Watch for new audio/video elements being added to the page
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (node.nodeType === 1) { // Element node
        if (node.tagName === 'AUDIO' || node.tagName === 'VIDEO') {
          applyVolumeToElement(node);
        }

        // Check child nodes too
        if (node.querySelectorAll) {
          const mediaElements = node.querySelectorAll('audio, video');
          mediaElements.forEach(element => {
            applyVolumeToElement(element);
          });
        }
      }
    });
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

  // Preserve the prototype
  AudioContextWrapper.prototype = OriginalAudioContext.prototype;

  // Replace the global AudioContext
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

      // Update regular audio/video elements
      applyVolumeToAll();
    }
  });
}

// Apply volume to any elements that might already exist
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', applyVolumeToAll);
} else {
  applyVolumeToAll();
}

// Reapply volume periodically to catch dynamically created elements
setInterval(applyVolumeToAll, 1000);
