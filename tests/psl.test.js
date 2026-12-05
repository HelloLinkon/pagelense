import test from "node:test";
import assert from "node:assert/strict";
import { getRegistrableDomain, sameRegistrableDomain } from "../lib/psl.js";

test("resolves simple subdomains", () => {
  assert.equal(getRegistrableDomain("www.example.com"), "example.com");
  assert.equal(getRegistrableDomain("app.example.com"), "example.com");
});

test("resolves multi-part public suffix", () => {
  assert.equal(getRegistrableDomain("www.example.co.uk"), "example.co.uk");
  assert.equal(getRegistrableDomain("api.service.co.uk"), "service.co.uk");
});

test("handles URLs, localhost, and IPs", () => {
  assert.equal(getRegistrableDomain("https://sub.example.com/path"), "example.com");
  assert.equal(getRegistrableDomain("localhost"), "localhost");
  assert.equal(getRegistrableDomain("127.0.0.1"), "127.0.0.1");
});

test("sameRegistrableDomain compares normalized domains", () => {
  assert.equal(sameRegistrableDomain("www.example.com", "app.example.com"), true);
  assert.equal(sameRegistrableDomain("example.com", "example.org"), false);
});
