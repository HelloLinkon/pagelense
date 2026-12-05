/**
 * Track A: legal document discovery (skeleton).
 * Owned by Group 2. Implemented after Track 0.
 */

export function scanLinks(_links, _options = {}) {
  return [];
}

export function rankCandidates(candidates = []) {
  return [...candidates];
}

export function classifyDiscoveryOutcome(candidates = []) {
  const list = candidates || [];
  if (list.length === 0) return { outcome: "none", missing: ["privacy", "terms"], candidates: [] };
  return { outcome: "partial", missing: [], candidates: list };
}

export async function probeKnownUrlPatterns(_options = {}) {
  return [];
}

export async function discoverDocuments(_options = {}) {
  return { outcome: "none", missing: ["privacy", "terms"], candidates: [], usedFallback: false };
}

export async function acceptManualUrl(_url, _options = {}) {
  return { ok: false, error: "Manual URL acceptance not implemented yet" };
}
