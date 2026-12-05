import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS, getDefaultSettings, buildConfigSignature } from "../lib/config.js";
import { PROMPT_VERSION } from "../lib/prompts.js";

test("defaults are exported and usable", () => {
  assert.equal(DEFAULTS.provider, "openai");
  assert.equal(DEFAULTS.model, "gpt-4o-mini");
  assert.equal(DEFAULTS.freshnessWindowDays, 7);
  assert.equal(DEFAULTS.cacheMaxEntries, 50);
  assert.equal(DEFAULTS.runBudget.maxProviderRequests, 6);
});

test("default settings reference defaults", () => {
  const settings = getDefaultSettings();
  assert.equal(settings.provider, DEFAULTS.provider);
  assert.equal(settings.model, DEFAULTS.model);
  assert.equal(settings.apiKey, "");
  assert.equal(settings.consentGranted, false);
});

test("config signature includes provider, model, prompt version", () => {
  const sig = buildConfigSignature({ provider: "openai", model: "gpt-4o-mini", promptVersion: PROMPT_VERSION });
  assert.equal(sig, `openai|gpt-4o-mini|${PROMPT_VERSION}`);
});
