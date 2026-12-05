/**
 * Message protocol for the terms-privacy-analyzer (design.md D4).
 * UI <-> service worker via chrome.runtime.sendMessage.
 * State is also persisted to storage; UI re-reads on open.
 */

export const MESSAGE_TYPES = /** @type {const} */ ({
  ANALYZE_START: "ANALYZE_START",
  ANALYZE_CANCEL: "ANALYZE_CANCEL",
  ANALYSIS_GET: "ANALYSIS_GET",
  DISCOVERY_SET_MANUAL_URL: "DISCOVERY_SET_MANUAL_URL",
  PROVIDER_TEST: "PROVIDER_TEST",
  SETTINGS_GET: "SETTINGS_GET",
  SETTINGS_SAVE: "SETTINGS_SAVE",
  ANALYSIS_STATE: "ANALYSIS_STATE",
  // internal (SW <-> offscreen)
  OFFSCREEN_EXTRACT_HTML: "OFFSCREEN_EXTRACT_HTML",
  OFFSCREEN_EXTRACT_PDF: "OFFSCREEN_EXTRACT_PDF",
  OFFSCREEN_PING: "OFFSCREEN_PING",
});

const UI_TO_SW = new Set([
  MESSAGE_TYPES.ANALYZE_START,
  MESSAGE_TYPES.ANALYZE_CANCEL,
  MESSAGE_TYPES.ANALYSIS_GET,
  MESSAGE_TYPES.DISCOVERY_SET_MANUAL_URL,
  MESSAGE_TYPES.PROVIDER_TEST,
  MESSAGE_TYPES.SETTINGS_GET,
  MESSAGE_TYPES.SETTINGS_SAVE,
]);

const REQUIRED_FIELDS = {
  [MESSAGE_TYPES.ANALYZE_START]: ["tabId", "domain"],
  [MESSAGE_TYPES.ANALYZE_CANCEL]: ["runId"],
  [MESSAGE_TYPES.ANALYSIS_GET]: ["domain"],
  [MESSAGE_TYPES.DISCOVERY_SET_MANUAL_URL]: ["runId", "url"],
  [MESSAGE_TYPES.PROVIDER_TEST]: ["provider", "model", "apiKey"],
  [MESSAGE_TYPES.SETTINGS_GET]: [],
  [MESSAGE_TYPES.SETTINGS_SAVE]: ["settings"],
  [MESSAGE_TYPES.ANALYSIS_STATE]: ["state"],
  [MESSAGE_TYPES.OFFSCREEN_EXTRACT_HTML]: ["requestId", "url", "html"],
  [MESSAGE_TYPES.OFFSCREEN_EXTRACT_PDF]: ["requestId", "url", "bytes"],
  [MESSAGE_TYPES.OFFSCREEN_PING]: [],
};

export function isKnownMessageType(type) {
  return Object.values(MESSAGE_TYPES).includes(type);
}

export function validateMessage(message) {
  const errors = [];
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return { ok: false, errors: ["message: must be an object"] };
  }
  if (typeof message.type !== "string" || !isKnownMessageType(message.type)) {
    return { ok: false, errors: [`message.type: unknown type "${message?.type}"`] };
  }
  const required = REQUIRED_FIELDS[message.type] || [];
  for (const field of required) {
    if (message[field] === undefined || message[field] === null || message[field] === "") {
      errors.push(`message.${field}: required for ${message.type}`);
    }
  }
  return { ok: errors.length === 0, errors };
}

export function isUiToServiceWorkerMessage(message) {
  return UI_TO_SW.has(message?.type);
}

function getRuntime() {
  if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) return chrome.runtime;
  throw new Error("chrome.runtime.sendMessage is not available in this context");
}

export async function sendMessage(message) {
  const validation = validateMessage(message);
  if (!validation.ok) {
    throw new Error(`Invalid message: ${validation.errors.join("; ")}`);
  }
  return getRuntime().sendMessage(message);
}

export function sendAnalyzeStart({ tabId, domain, force = false }) {
  return sendMessage({ type: MESSAGE_TYPES.ANALYZE_START, tabId, domain, force });
}
export function sendAnalyzeCancel({ runId }) {
  return sendMessage({ type: MESSAGE_TYPES.ANALYZE_CANCEL, runId });
}
export function sendAnalysisGet({ tabId, domain }) {
  return sendMessage({ type: MESSAGE_TYPES.ANALYSIS_GET, tabId, domain });
}
export function sendDiscoverySetManualUrl({ runId, url }) {
  return sendMessage({ type: MESSAGE_TYPES.DISCOVERY_SET_MANUAL_URL, runId, url });
}
export function sendProviderTest({ provider, model, apiKey }) {
  return sendMessage({ type: MESSAGE_TYPES.PROVIDER_TEST, provider, model, apiKey });
}
export function sendSettingsGet() {
  return sendMessage({ type: MESSAGE_TYPES.SETTINGS_GET });
}
export function sendSettingsSave(settings) {
  return sendMessage({ type: MESSAGE_TYPES.SETTINGS_SAVE, settings });
}

/**
 * Broadcast an analysis state update. Persists to storage so UIs can re-read
 * on open (D4), then best-effort runtime message for live listeners.
 */
export async function broadcastState(state, deps = {}) {
  const storage = deps.storageArea ?? (typeof chrome !== "undefined" ? chrome.storage?.local : null);
  const runtime = deps.runtime ?? (typeof chrome !== "undefined" ? chrome.runtime : null);
  if (storage?.set) {
    await storage.set({ analysisState: state, [`analysisState:${state.domain}`]: state });
  }
  if (runtime?.sendMessage) {
    try {
      await runtime.sendMessage({ type: MESSAGE_TYPES.ANALYSIS_STATE, state });
    } catch (_err) {
      // No receiver (side panel closed) is fine; storage is the source of truth.
    }
  }
  return state;
}
