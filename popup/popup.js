// Popup script. Runs each time the popup opens; keep it lightweight.
// `type="module"` in popup.html lets you import shared modules.

const enabledCheckbox = document.getElementById("enabled");
const statusEl = document.getElementById("status");
const openOptionsButton = document.getElementById("open-options");

const DEFAULT_SETTINGS = { enabled: true };

async function init() {
  const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  enabledCheckbox.checked = settings.enabled;
  statusEl.textContent = settings.enabled ? "Enabled" : "Disabled";

  // Optional: info about the current tab. Requires the "activeTab" permission
  // (granted when the user invokes the extension).
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (tab?.url) statusEl.title = tab.url;
  } catch {
    // chrome.tabs.query can fail on restricted pages; ignore.
  }
}

enabledCheckbox.addEventListener("change", async () => {
  const enabled = enabledCheckbox.checked;
  await chrome.storage.sync.set({ enabled });
  statusEl.textContent = enabled ? "Enabled" : "Disabled";
});

openOptionsButton.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

init().catch((error) => console.error("[pageLense] popup error", error));
