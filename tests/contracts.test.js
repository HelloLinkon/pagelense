import test from "node:test";
import assert from "node:assert/strict";
import {
  makeAnalysisResult,
  makeAnalysisState,
  makeCacheEntry,
  makeDocumentCandidate,
  makeExtractedDocument,
  validateAnalysisResult,
  validateAnalysisState,
  validateCacheEntry,
  validateDocumentCandidate,
  validateExtractedDocument,
} from "../lib/contracts.js";

test("DocumentCandidate valid fixture passes", () => {
  const result = validateDocumentCandidate(makeDocumentCandidate());
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
});

test("DocumentCandidate invalid fixture fails", () => {
  const result = validateDocumentCandidate({ url: "", type: "nope", confidence: 2, source: "bad" });
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((e) => e.includes("confidence")));
  assert.ok(result.errors.some((e) => e.includes("type")));
});

test("ExtractedDocument valid fixture passes", () => {
  const result = validateExtractedDocument(makeExtractedDocument());
  assert.equal(result.ok, true);
});

test("ExtractedDocument invalid fixture fails", () => {
  const result = validateExtractedDocument(makeExtractedDocument({ anchors: [{ bad: true }], status: "nope" }));
  assert.equal(result.ok, false);
  assert.ok(result.errors.length > 0);
});

test("AnalysisResult valid fixture passes", () => {
  const result = validateAnalysisResult(makeAnalysisResult());
  assert.equal(result.ok, true);
});

test("AnalysisResult invalid fixture fails", () => {
  const result = validateAnalysisResult(makeAnalysisResult({ findings: [{}], schemaVersion: 0 }));
  assert.equal(result.ok, false);
});

test("AnalysisState valid fixture passes", () => {
  const result = validateAnalysisState(makeAnalysisState());
  assert.equal(result.ok, true);
});

test("CacheEntry valid fixture passes", () => {
  const result = validateCacheEntry(makeCacheEntry());
  assert.equal(result.ok, true);
});

test("CacheEntry invalid fixture fails", () => {
  const result = validateCacheEntry(makeCacheEntry({ configSignature: "", key: "" }));
  assert.equal(result.ok, false);
});
