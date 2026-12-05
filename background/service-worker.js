// Background service worker (Manifest V3).
//
// Notes:
// - This file runs in a service worker: no DOM, no `window`, no `document`.
// - It is event-driven and can be terminated at any time; never rely on
//   in-memory globals for anything you need to keep. Use `chrome.storage`
//   for persistence.
// - Registered as `"type": "module"`, so you can `import` other modules here.
// - Chrome APIs in MV3 return promises; `await` them (or pass callbacks).

const DEFAULT_SETTINGS = {
  enabled: true,
  greeting: "Hello from pageLense!",
};

// One-time setup when the extension is installed or updated.
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log(`[pageLense] onInstalled: ${details.reason}`);

  // Seed default settings without overwriting existing values.
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  await chrome.storage.sync.set(stored);
});

// Example: keyboard shortcut. Wire it up in manifest.json under "commands"
// and define a suggested key there to make it work.
chrome.commands?.onCommand.addListener((command) => {
  console.log(`[pageLense] command received: ${command}`);
});

// Example: messages from content scripts / popup / options pages.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // Return `true` and call `sendResponse` asynchronously to keep the
  // message channel open. Or return a promise in MV3.
  handleMessage(message, sender)
    .then((response) => sendResponse(response))
    .catch((error) => sendResponse({ ok: false, error: String(error) }));
  return true;
});

async function handleMessage(message, sender) {
  switch (message?.type) {
    case "GET_SETTINGS": {
      const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);
      return { ok: true, settings };
    }
    case "PAGE_READY": {
      console.log("[pageLense] content script ready on", sender.url);
      return { ok: true };
    }
    default:
      return { ok: false, error: `Unknown message type: ${message?.type}` };
  }
}

// Example: clicking the toolbar icon when no popup is set.
// (The default popup is configured, so this won't fire while a popup exists.)
// chrome.action.onClicked.addListener((tab) => { ... });
