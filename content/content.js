// Content script: injected into matching pages (see manifest.json).
//
// Notes:
// - Runs in an isolated world: it shares the page's DOM but NOT its
//   JavaScript globals. To touch page JS you'd need `chrome.scripting`
//   with `world: "MAIN"`, or inject a <script> tag (subject to page CSP).
// - Talk to the background worker with chrome.runtime.sendMessage(...).
// - Extension files you reference from the page must be listed under
//   "web_accessible_resources" in manifest.json.

const DEFAULT_SETTINGS = { enabled: true, greeting: "Hello from pageLense!" };

async function main() {
  const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  if (!settings.enabled) return;

  // Example: notify the background worker that we loaded.
  chrome.runtime.sendMessage({ type: "PAGE_READY" }).catch(() => {
    // The service worker may not be listening yet; that's fine.
  });

  // Your content-script logic goes here.
}

main().catch((error) =>
  console.error("[pageLense] content script error", error),
);
