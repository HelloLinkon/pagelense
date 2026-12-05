/** Track E side panel shell. */
import { MESSAGE_TYPES } from "../lib/messaging.js";

const stateEl = document.getElementById("state");
const resultEl = document.getElementById("result");

function renderMessage(text) {
  stateEl.hidden = false;
  resultEl.hidden = true;
  stateEl.textContent = "";
  const p = document.createElement("p");
  p.textContent = text;
  stateEl.append(p);
}

async function init() {
  renderMessage("Ready. Open a site and start analysis from the popup.");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.url) {
      const url = new URL(tab.url);
      renderMessage(`Ready to analyze ${url.hostname}.`);
    }
  } catch {
    // ignore
  }
}

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === MESSAGE_TYPES.ANALYSIS_STATE) {
    renderMessage(`Status: ${message.state?.stage || "unknown"}`);
  }
});

init().catch((err) => {
  console.error("[pageLense] sidepanel init error", err);
  renderMessage("Could not load the side panel.");
});
