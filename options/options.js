// Options page script. Settings are persisted with chrome.storage.sync,
// which syncs across the user's Chrome instances when sync is enabled.

const DEFAULT_SETTINGS = { enabled: true, greeting: "Hello from pageLense!" };

const enabledCheckbox = document.getElementById("enabled");
const greetingInput = document.getElementById("greeting");
const saveButton = document.getElementById("save");
const statusEl = document.getElementById("status");

async function restore() {
  const settings = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  enabledCheckbox.checked = settings.enabled;
  greetingInput.value = settings.greeting;
}

async function save() {
  await chrome.storage.sync.set({
    enabled: enabledCheckbox.checked,
    greeting: greetingInput.value.trim() || DEFAULT_SETTINGS.greeting,
  });
  statusEl.textContent = "Saved.";
  setTimeout(() => (statusEl.textContent = ""), 1500);
}

saveButton.addEventListener("click", () =>
  save().catch((e) => console.error(e)),
);

restore().catch((error) => console.error("[pageLense] options error", error));
