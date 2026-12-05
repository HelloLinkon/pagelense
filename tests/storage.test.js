import test from "node:test";
import assert from "node:assert/strict";
import { maskApiKey, isMaskedApiKey, redactForLog, ensureSchemaVersion, STORAGE_SCHEMA_VERSION } from "../lib/storage.js";

test("maskApiKey masks keys and never returns full key", () => {
  const masked = maskApiKey("sk-1234567890abcdef");
  assert.equal(masked.includes("abcdef"), false);
  assert.equal(masked.endsWith("cdef"), true);
  assert.equal(masked.startsWith("••••"), true);
  assert.equal(isMaskedApiKey(masked), true);
});

test("maskApiKey handles short/empty values", () => {
  assert.equal(maskApiKey(""), "");
  assert.equal(maskApiKey("short"), "••••••••");
});

test("redactForLog redacts secret fields", () => {
  const redacted = redactForLog({ apiKey: "sk-secret", nested: { token: "abc" }, ok: "yes" });
  assert.equal(redacted.apiKey, "[REDACTED]");
  assert.equal(redacted.nested.token, "[REDACTED]");
  assert.equal(redacted.ok, "yes");
});

test("ensureSchemaVersion accepts matching schema and rejects mismatch", async () => {
  const store = {
    data: { schemaVersion: STORAGE_SCHEMA_VERSION },
    async get(keys) {
      const out = {};
      for (const k of keys) out[k] = this.data[k];
      return out;
    },
    async set(values) {
      Object.assign(this.data, values);
    },
  };
  const original = globalThis.chrome;
  globalThis.chrome = { storage: { local: store } };
  try {
    const v = await ensureSchemaVersion("local");
    assert.equal(v, STORAGE_SCHEMA_VERSION);

    store.data.schemaVersion = 999;
    await assert.rejects(() => ensureSchemaVersion("local"), /Unsupported storage schema version/);
  } finally {
    globalThis.chrome = original;
  }
});
