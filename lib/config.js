/** Default configuration values (design.md D8 / D9 / proposal). */

export const DEFAULTS = /** @type {const} */ ({
  provider: "openai",
  model: "gpt-4o-mini",
  freshnessWindowDays: 7,
  cacheMaxEntries: 50,
  stageTimeoutMs: 30000,
  runBudget: {
    maxProviderRequests: 6,
    maxInputChars: 120000,
    maxConcurrentRequests: 2,
  },
  discovery: {
    maxProbeCount: 6,
    probeTimeoutMs: 5000,
  },
  extraction: {
    maxPages: 5,
    fetchTimeoutMs: 15000,
  },
});

export function getDefaultSettings() {
  return {
    provider: DEFAULTS.provider,
    model: DEFAULTS.model,
    apiKey: "",
    consentGranted: false,
    consentGrantedAt: null,
    freshnessWindowDays: DEFAULTS.freshnessWindowDays,
    cacheMaxEntries: DEFAULTS.cacheMaxEntries,
  };
}

export function buildConfigSignature({ provider, model, promptVersion }) {
  return `${provider}|${model}|${promptVersion}`;
}
