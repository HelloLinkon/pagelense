/**
 * Typed storage helpers. API keys and cache stay in local (never sync).
 * Preferences may use sync. Includes schema-version handling and key masking.
 */

export const STORAGE_SCHEMA_VERSION = 1;

export const STORAGE_KEYS = /** @type {const} */ ({
  SETTINGS: "settings",
  CACHE: "analysisCache",
  ANALYSIS_STATE: "analysisState",
  CONSENT: "consent",
  SCHEMA_VERSION: "schemaVersion",
});

function getArea(area) {
  if (typeof chrome === "undefined" || !chrome.storage?.[area]) {
    throw new Error(`chrome.storage.${area} is not available`);
  }
  return chrome.storage[area];
}

export async function getLocal(keys) {
  return getArea("local").get(keys);
}
export async function setLocal(values) {
  return getArea("local").set(values);
}
export async function removeLocal(keys) {
  return getArea("local").remove(keys);
}
export async function getSync(keys) {
  return getArea("sync").get(keys);
}
export async function setSync(values) {
  return getArea("sync").set(values);
}
export async function removeSync(keys) {
  return getArea("sync").remove(keys);
}

export async function ensureSchemaVersion(area = "local") {
  const store = getArea(area);
  const data = await store.get([STORAGE_KEYS.SCHEMA_VERSION]);
  const current = data[STORAGE_KEYS.SCHEMA_VERSION];
  if (current === undefined) {
    await store.set({ [STORAGE_KEYS.SCHEMA_VERSION]: STORAGE_SCHEMA_VERSION });
    return STORAGE_SCHEMA_VERSION;
  }
  if (current !== STORAGE_SCHEMA_VERSION) {
    throw new Error(
      `Unsupported storage schema version ${String(current)} (expected ${STORAGE_SCHEMA_VERSION})`,
    );
  }
  return current;
}

/** Mask an API key for display. Never returns the full key. */
export function maskApiKey(key) {
  if (typeof key !== "string" || key.length === 0) return "";
  if (key.length <= 8) return "••••••••";
  const tail = key.slice(-4);
  return `••••••••••••${tail}`;
}

export function isMaskedApiKey(value) {
  return typeof value === "string" && value.includes("••••");
}

/** Redact secrets from an object before logging. */
export function redactForLog(value) {
  if (typeof value === "string") {
    // crude but safe: redact things that look like keys
    if (/^(sk-|sk-ant-|AIza|Bearer\s+)/.test(value) || value.length > 40) return "[REDACTED]";
    return value;
  }
  if (Array.isArray(value)) return value.map(redactForLog);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (/api.?key|authorization|secret|token/i.test(k)) out[k] = "[REDACTED]";
      else out[k] = redactForLog(v);
    }
    return out;
  }
  return value;
}
