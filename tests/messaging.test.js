import test from "node:test";
import assert from "node:assert/strict";
import { MESSAGE_TYPES, validateMessage, isUiToServiceWorkerMessage } from "../lib/messaging.js";

test("validateMessage accepts known messages with required fields", () => {
  assert.equal(validateMessage({ type: MESSAGE_TYPES.ANALYZE_START, tabId: 1, domain: "example.com" }).ok, true);
  assert.equal(validateMessage({ type: MESSAGE_TYPES.SETTINGS_GET }).ok, true);
  assert.equal(validateMessage({ type: MESSAGE_TYPES.ANALYSIS_STATE, state: { runId: "r" } }).ok, true);
});

test("validateMessage rejects unknown or incomplete messages", () => {
  assert.equal(validateMessage({ type: "NOPE" }).ok, false);
  const missing = validateMessage({ type: MESSAGE_TYPES.ANALYZE_START, domain: "example.com" });
  assert.equal(missing.ok, false);
  assert.ok(missing.errors.some((e) => e.includes("tabId")));
});

test("isUiToServiceWorkerMessage classifies UI messages", () => {
  assert.equal(isUiToServiceWorkerMessage({ type: MESSAGE_TYPES.ANALYZE_START }), true);
  assert.equal(isUiToServiceWorkerMessage({ type: MESSAGE_TYPES.ANALYSIS_STATE }), false);
});
