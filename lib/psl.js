/**
 * Registrable-domain resolver (design.md D10).
 * Uses a small multi-part suffix list for common cases and falls back to
 * the hostname when unknown. Not a full PSL, but deterministic and local.
 */

const MULTI_PART_SUFFIXES = [
  "co.uk",
  "org.uk",
  "ac.uk",
  "gov.uk",
  "co.jp",
  "com.au",
  "net.au",
  "org.au",
  "com.br",
  "com.mx",
  "co.in",
  "co.nz",
];

function normalizeHostname(input) {
  if (!input || typeof input !== "string") return "";
  let host = input.trim().toLowerCase();
  if (!host) return "";
  // Allow passing a URL.
  if (host.includes("://")) {
    try {
      host = new URL(host).hostname.toLowerCase();
    } catch {
      return "";
    }
  }
  // Strip port/path noise if a bare host:port slipped through.
  host = host.split("/")[0].split("?")[0].split("#")[0];
  if (host.includes(":")) host = host.split(":")[0];
  if (host.endsWith(".")) host = host.slice(0, -1);
  return host;
}

function isIpv4(host) {
  const parts = host.split(".");
  if (parts.length !== 4) return false;
  return parts.every((p) => /^\d+$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
}

export function getRegistrableDomain(input) {
  const host = normalizeHostname(input);
  if (!host) return "";
  if (host === "localhost" || isIpv4(host) || host.includes(":")) return host;

  const labels = host.split(".").filter(Boolean);
  if (labels.length <= 2) return host;

  const lastTwo = labels.slice(-2).join(".");
  const lastThree = labels.slice(-3).join(".");

  for (const suffix of MULTI_PART_SUFFIXES) {
    if (host === suffix || host.endsWith(`.${suffix}`)) {
      const suffixParts = suffix.split(".").length;
      const needed = suffixParts + 1;
      if (labels.length >= needed) return labels.slice(-needed).join(".");
      return host;
    }
  }

  // Fallback: last two labels.
  return lastTwo || host;
}

export function sameRegistrableDomain(a, b) {
  const da = getRegistrableDomain(a);
  const db = getRegistrableDomain(b);
  return Boolean(da) && da === db;
}
