# Tasks

> **Parallel execution map.** Tasks in Group 1 (Track 0) are blocking and land first. After they merge, Groups 2–8 run in parallel because each owns disjoint files and codes against `lib/contracts.js` from design.md. Group 9 runs last. Do not start two groups that need to edit the same file.
>
> | Group | Track | Owns files | Spec |
> |-------|-------|------------|------|
> | 1 | Foundation | `manifest.json`, `lib/*`, `tests/` | design D3/D4 |
> | 2 | A Discovery | `background/discovery.js`, `tests/discovery.test.js` | `legal-document-discovery` |
> | 3 | B Extraction | `background/extraction.js`, `offscreen/*` | `legal-document-extraction` |
> | 4 | C Analysis | `background/analysis.js`, `background/providers/*`, `lib/prompts.js` | `privacy-analysis` |
> | 5 | D Cache | `background/cache.js`, `tests/cache.test.js` | `analysis-cache` |
> | 6 | E Digest UI | `sidepanel/*`, `popup/*`, `lib/ui/*` | `privacy-digest` |
> | 7 | F Settings | `options/*`, `lib/settings.js` | `llm-provider-config` |
> | 8 | G Orchestration | `background/orchestrator.js`, `background/service-worker.js` | `analysis-orchestration` |
> | 9 | I Integration | cross-track wiring, docs | all |

## 1. Foundation (Track 0 — blocking)

- [x] 1.1 Update `manifest.json` with `sidePanel`, `offscreen`, and `host_permissions` for `<all_urls>`, add `side_panel.default_path`, and keep existing entries; verify the extension loads unpacked with no manifest error and `npm run check` passes.
- [x] 1.2 Create `lib/contracts.js` with the `DocumentCandidate`, `ExtractedDocument`, `AnalysisResult`, `AnalysisState`, `CacheEntry` typedefs, mock factories, and runtime validators from design.md D3; verify `node --test tests/contracts.test.js` passes for valid and invalid fixtures.
- [x] 1.3 Create `lib/messaging.js` with message-type constants, `sendMessage` wrappers, and a `broadcastState` helper for the protocol in design.md D4; verify importing it in a page logs no errors and unit tests cover message shape validation.
- [x] 1.4 Create `lib/storage.js` with typed `getLocal`/`setLocal`/`getSync`/`setSync` helpers, schema-version handling, and a key-masking helper; verify unit tests cover masking and schema rejection.
- [x] 1.5 Create `lib/config.js` (defaults: provider, model, freshness window, cache limit, stage timeout, run budget) and `lib/prompts.js` skeleton with a `PROMPT_VERSION` constant and the analysis JSON schema; verify defaults are exported and referenced by a test.
- [x] 1.6 Create `lib/psl.js` with a registrable-domain resolver and hostname fallback; verify unit tests cover `www.example.com`, `app.example.com`, and a multi-part suffix such as `example.co.uk`.
- [x] 1.7 Add a `test` script (`node --test`) to `package.json` and a `tests/` convention; verify `npm test` runs and reports passing tests.
- [x] 1.8 Create empty module skeletons and exported signatures for every track (`discovery`, `extraction`, `analysis`, `providers`, `cache`, `orchestrator`, `settings`, UI helpers) so parallel tracks compile; verify `npm run check` passes and the extension still loads.
- [x] 1.9 Document the shared contracts and message protocol in `docs/tracks/foundation.md`; verify every typedef in design.md D3 appears in the doc.

## 2. Track A — Legal Document Discovery

- [ ] 2.1 Implement link scanning from a parsed link list into `DocumentCandidate[]` (text/URL/host signals, dedupe by URL); verify unit tests cover footer links, duplicate links, and a page with no legal links.
- [ ] 2.2 Implement type classification and confidence ranking so known legal paths (`/privacy`, `/terms`, `/legal`, `/cookies`) outrank generic links; verify tests show `/legal/privacy` ranked above `/about`.
- [ ] 2.3 Implement URL-heuristic fallback that probes common patterns against the site origin with a bound and timeout only when page links yield no privacy/terms pair; verify tests with a mocked fetch cover a hit and an all-miss case.
- [ ] 2.4 Implement manual URL acceptance and validation, returning an accepted candidate or a user-readable rejection; verify tests cover a valid manual URL and an unfetchable/invalid one.
- [ ] 2.5 Implement the complete/partial/none outcome with the missing-document-type detail; verify tests cover both-found, privacy-only, and none-found.
- [ ] 2.6 Write `docs/tracks/discovery.md` describing signals, ranking, and fallback; verify the documented behavior matches the tests.

## 3. Track B — Legal Document Extraction

- [ ] 3.1 Implement byte fetching for accepted candidate URLs with host-permission checks, content-type detection, per-request timeout, and explicit not-fetched errors; verify tests with a mocked fetch cover HTML, PDF, and a disallowed URL.
- [ ] 3.2 Create the offscreen document (`offscreen/offscreen.html`, `offscreen/offscreen.js`) and a request/response channel from the service worker for DOM parsing; verify the offscreen document is created on demand and returns a parse result without errors.
- [ ] 3.3 Implement HTML main-content extraction that strips navigation/ads and preserves headings and list structure; verify tests confirm nav is removed and headings survive.
- [ ] 3.4 Implement stable anchor generation (`docId:s<ordinal>`) and quote resolution against normalized text; verify tests confirm anchors are stable across re-extraction and a quote resolves to its anchor.
- [ ] 3.5 Implement multi-page following with a page bound and a `truncated` flag; verify tests cover a combined multi-page document and a bound-reached case.
- [ ] 3.6 Implement PDF text extraction in the offscreen document using a locally vendored reader, behind a capability flag if needed; verify a sample PDF yields text or is reported as unsupported, never silently empty.
- [ ] 3.7 Implement per-document status (`extracted`/`partial`/`failed`) and continue-when-one-fails behavior; verify tests cover one-fails and all-fail cases.
- [ ] 3.8 Write `docs/tracks/extraction.md` covering the offscreen boundary and anchor scheme; verify the anchor format in the doc matches the implementation.

## 4. Track C — Privacy Analysis and Providers

- [ ] 4.1 Implement the provider interface and registry from design.md D2 with `analyze` and `test`; verify a mock provider conforms and an unknown provider returns a readable error.
- [ ] 4.2 Implement the OpenAI-compatible provider with structured JSON output and key-safe error handling; verify unit tests with a mocked HTTP response parse a valid result and never log the key.
- [ ] 4.3 Implement the Anthropic provider behind the same interface; verify unit tests cover a valid response and an invalid-key error mapped to a readable message.
- [ ] 4.4 Implement prompt construction that supplies extracted anchors and requires the `AnalysisResult` schema, gated by `PROMPT_VERSION`; verify the prompt includes every allowed `anchorId` and is unit-tested.
- [ ] 4.5 Validate provider output against the schema with bounded retries, and drop findings whose citation does not resolve to a quoted passage; verify tests cover malformed output (error) and an unresolvable citation (finding dropped).
- [ ] 4.6 Implement severity ranking, severity rationale, recommended actions with kinds, and insufficient-evidence results; verify tests cover high-before-low ordering, action kinds, and missing-document handling.
- [ ] 4.7 Implement map-reduce chunking for large documents with a per-run input/request budget and a truncation flag; verify tests confirm input stays within budget and truncation is recorded.
- [ ] 4.8 Write `docs/tracks/analysis.md` covering prompt versioning, validation, and cost bounds; verify the documented schema matches `lib/contracts.js`.

## 5. Track D — Analysis Cache

- [ ] 5.1 Implement cache read/write keyed by registrable domain storing `CacheEntry` with result, sources, timestamps, and `configSignature`; verify tests round-trip an entry and confirm a second read does not call the provider.
- [ ] 5.2 Implement validity checks for `configSignature` and the freshness window, treating mismatch or expiry as stale; verify tests cover provider/model change, prompt-version change, and expiry.
- [ ] 5.3 Implement oldest-first eviction at the configured entry bound and a clear-all operation; verify tests fill past the bound and confirm the oldest entries are gone.
- [ ] 5.4 Implement "keep prior result until a forced re-analysis succeeds" semantics; verify a test confirms a failed re-analysis preserves the old entry.
- [ ] 5.5 Write `docs/tracks/cache.md` covering the key, signature, freshness, and eviction rules; verify it matches the `analysis-cache` spec scenarios.

## 6. Track E — Privacy Digest UI

- [ ] 6.1 Build the side panel shell and open it from the popup's analyze action for the active tab; verify loading the extension opens a side panel for a test tab.
- [ ] 6.2 Implement the full state set (unconfigured, ready, analyzing, partial, no-documents, insufficient-evidence, error, complete) from `AnalysisState` with a next action per state; verify each state renders from a fixture.
- [ ] 6.3 Render summary-first findings, data categories, rights, and recommended actions, omitting empty categories; verify a fixture with mixed severities puts top items first and drops empty sections.
- [ ] 6.4 Render severity with a label and non-color styling, expandable citations with quoted text, and source links; verify a finding expands to its quote and its source opens the document URL.
- [ ] 6.5 Show the not-legal-advice notice, generated timestamp, staleness marker, and source count on every result view; verify cached and partial fixtures show the notice and timestamp.
- [ ] 6.6 Make the panel keyboard operable with visible focus and ARIA labels that include finding and severity; verify a keyboard-only pass reaches every action and a screen-reader name includes the severity.
- [ ] 6.7 Add the "privacy nutrition label" styling in `sidepanel/sidepanel.css` and shared UI helpers in `lib/ui/`; verify pure render helpers with unit tests and a visual load-unpacked check.
- [ ] 6.8 Write `docs/tracks/digest.md` describing states, citation interaction, and accessibility; verify it matches the `privacy-digest` spec scenarios.

## 7. Track F — LLM Provider Configuration and Consent

- [ ] 7.1 Build provider/model selection and a masked API-key field in `options/`; verify saving a provider, model, and key persists and mask-renders on reload.
- [ ] 7.2 Implement save/load of provider settings in `chrome.storage.local`, clearing the key, and resetting settings; verify tests confirm the key never lands in `storage.sync` and reset invalidates the config signature.
- [ ] 7.3 Wire the connectivity test button to the provider `test()` method and surface success or a readable failure; verify a valid and an invalid key render the expected result.
- [ ] 7.4 Implement the explicit consent gate before the first analysis, persist consent, and allow revoking it; verify a test confirms analysis is blocked until consent and blocked again after revoke.
- [ ] 7.5 Add a "clear cached analyses" control in settings wired to the cache clear operation; verify clearing removes entries and reports success.
- [ ] 7.6 Write `docs/tracks/settings.md` covering key storage, masking, consent, and what data leaves the browser; verify it matches the `llm-provider-config` spec scenarios.

## 8. Track G — Analysis Orchestration

- [ ] 8.1 Implement the run state machine (idle → discovering → extracting → analyzing → complete/cancelled/error) with persistence to `chrome.storage.local` on each transition; verify tests cover every transition and state survives a simulated worker restart.
- [ ] 8.2 Implement prerequisite guards for consent, provider configuration, and key presence before any provider request; verify tests confirm each missing prerequisite blocks with the correct message.
- [ ] 8.3 Wire discovery → extraction → analysis through the contracts, accepting track dependencies via imports; verify an end-to-end run with mocks completes and reports per-stage progress.
- [ ] 8.4 Implement cache-first execution and forced re-analysis; verify a valid cache hit makes zero provider calls and `force` bypasses it.
- [ ] 8.5 Implement cancellation, discard of in-flight results after cancel, and a cancelled terminal state; verify tests confirm no new requests start after cancel and late results are discarded.
- [ ] 8.6 Implement partial-result completion, fatal-error handling, per-stage timeouts, and a concurrency bound; verify tests cover one-document failure, provider unreachable, stage timeout, and bounded concurrency.
- [ ] 8.7 Implement the service-worker message router for `ANALYZE_START`, `ANALYZE_CANCEL`, `ANALYSIS_GET`, `DISCOVERY_SET_MANUAL_URL`, `PROVIDER_TEST`, and `SETTINGS_*`; verify each message returns the documented shape.
- [ ] 8.8 Write `docs/tracks/orchestration.md` covering the state machine, persistence, and error model; verify it matches the `analysis-orchestration` spec scenarios.

## 9. Integration and QA (Track I — after Groups 2–8)

- [ ] 9.1 Remove all track stubs and wire the real discovery, extraction, analysis, cache, settings, and UI implementations together; verify an end-to-end mock run reaches `complete` with a schema-valid, cited result.
- [ ] 9.2 Run a load-unpacked manual pass on a real HTML privacy policy, a multi-page policy, and a PDF, confirming the digest shows citations that resolve to quoted text; verify each source link opens the document.
- [ ] 9.3 Exercise every spec scenario via focused tests or documented manual steps, including no-documents, partial, insufficient-evidence, invalid-output, cache-stale, and cancellation paths; verify each produces its specified outcome.
- [ ] 9.4 Run `npm run check`, `npm run lint`, and `npm test`; verify all three pass with no errors.
- [ ] 9.5 Run `openspec validate "terms-privacy-analyzer" --strict`; verify the change remains valid after implementation.
- [ ] 9.6 Update `README.md` with setup (load unpacked, provider/key, consent), usage, and the data-flow/privacy note; verify the documented steps work from a clean profile.

## Workflow follow-up

- Archive the change after review and a passing implementation.
- Verify the archived result and that `openspec/specs/` now contains the seven capabilities.
