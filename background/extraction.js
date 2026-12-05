/**
 * Track B: extraction skeleton. Real fetch/offscreen/PDF work implemented in 3.x.
 */
import { makeExtractedDocument } from "../lib/contracts.js";

export async function fetchDocument(_candidate, _options = {}) {
  throw new Error("extraction.fetchDocument not implemented yet");
}

export async function extractFromHtml(_input) {
  throw new Error("extraction.extractFromHtml not implemented yet");
}

export async function extractFromPdf(_input) {
  throw new Error("extraction.extractFromPdf not implemented yet");
}

export function makeFailedDocument(candidate, error) {
  return makeExtractedDocument({
    docId: candidate?.url ? simpleHash(candidate.url) : "unknown",
    url: candidate?.url || "",
    type: candidate?.type || "other",
    status: "failed",
    title: candidate?.title,
    text: "",
    anchors: [],
    truncated: false,
    pageCount: 0,
    error: error || "Extraction failed",
  });
}

export function simpleHash(input) {
  let hash = 0;
  const str = String(input);
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return `doc-${Math.abs(hash)}`;
}
