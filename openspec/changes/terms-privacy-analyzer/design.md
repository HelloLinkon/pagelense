# Design

## Context

The project is the unmodified `pageLense` MV3 boilerplate: plain JavaScript, ES modules, no build step, and only `storage` + `activeTab` permissions (see `manifest.json` and `README.md`). There are no existing specs; this change introduces the project's first capabilities. Requirements live in `proposal.md` and `specs/*/spec.md`; this document only explains how to build them.

Hard constraints that shape the approach:

- **MV3 service worker has no DOM.** No `DOMParser`, no `document`. HTML-to-text and PDF parsing must happen in a context that has a DOM.
- **No remote code.** Any parser, PDF reader, or validator must ship inside the extension.
- **Service worker can be killed at any time.** In-flight analysis state cannot live only in globals.
- **Network egress** to the chosen LLM provider is required; a bring-your-own-key model is the v1 scope.
- **No bundler.** New modules are plain ES modules resolved by relative paths; third-party code is vendored as prebuilt files.

## Goals / Non-Goals

**Goals:**

- A single, stable set of shared data contracts that every workstream codes against.
- Seven capabilities that can be implemented in parallel by separate workers with minimal file overlap.
- An orchestration layer that survives service-worker restarts and exposes progress to the UI.
- Citation-backed results where every shown finding resolves to extracted, quoted text.
- Bounded cost: chunking, caching, and per-run budgets.

**Non-Goals:**

- Hosted backend, accounts, billing, or subscription management (future productization).
- Legal advice or a definitive compliance verdict.
- Clause-by-clause restatement of entire documents.
- Additional browsers, i18n, or non-English output (text may be English-only in v1).
- Streaming token-by-token UI.

## Decisions

### D1 — One change, seven capabilities, parallel tracks against shared contracts

The feature is cohesive (one archive), but implementation is split into tracks per capability. A small **Track 0** lands the shared contracts, message protocol, storage helpers, manifest permissions, and empty module skeletons. After that, Tracks A–F proceed in parallel against those interfaces; Track G (orchestration) also starts after Track 0 using stubs; Track I (integration/QA) runs last.

**Parallel workstream plan:**

```
 Track 0  contracts + messaging + storage + manifest + skeletons   [blocking, small]
    |
    +--> A  discovery ......... background/discovery.js
    +--> B  extraction ........ background/extraction.js, offscreen/*
    +--> C  providers+analysis  background/analysis.js, background/providers/*, lib/prompts.js
    +--> D  cache ............. background/cache.js
    +--> E  digest UI ......... sidepanel/*, popup/*, lib/ui/*
    +--> F  settings/consent ... options/*, lib/settings.js
    +--> G  orchestration ..... background/orchestrator.js (+ service-worker router)
    |
    +--> I  integration + QA ... cross-track wiring, end-to-end tests
```

File ownership is disjoint per track (only Track 0 touches `manifest.json`; only Track G owns `background/service-worker.js` and `background/orchestrator.js`). This avoids merge conflicts. Alternatives considered: one sequential plan (slower, no parallelism) and multiple separate changes (breaks the cohesive archive and duplicates shared contracts).

### D2 — Bring-your-own-key, direct provider calls, no backend

Provider requests go directly from the extension to the chosen API using the user's key, through a thin provider interface. This avoids a server in v1 and keeps the key on the user's machine. Alternatives: a hosted proxy (needed later for Web Store strangers, adds accounts/cost) and a local model (heavier setup). The provider layer is abstracted so a proxy can replace direct calls without touching analysis.

**Provider interface:**

```
Provider {
  id: string, name: string, models: string[],
  analyze({ system, user, schema, signal }) -> { text, usage },
  test({ signal }) -> { ok: boolean, error?: string }
}
```

Initial providers: OpenAI-compatible and Anthropic, selected first because they offer JSON/structured output. Gemini can be added behind the same interface.

### D3 — Shared data contracts are the parallelism boundary

These shapes are frozen in `lib/contracts.js` (JSDoc typedefs + runtime validators) in Track 0. Every track imports them; mock factories live beside them for tests.

```
DocumentCandidate {
  url: string,
  type: "terms" | "privacy" | "cookies" | "other",
  confidence: number,                 // 0..1
  source: "page-link" | "url-heuristic" | "manual",
  title?: string
}

ExtractionAnchor {
  anchorId: string,                   // stable: `${docId}:s${ordinal}`
  section: string,                    // nearest heading
  start: number, end: number,         // char offsets into normalized text
  text: string                        // the passage
}

ExtractedDocument {
  docId: string,                      // stable hash of url
  url: string,
  type: DocumentType,
  status: "extracted" | "partial" | "failed",
  title?: string,
  text: string,                       // normalized full text
  anchors: ExtractionAnchor[],
  truncated: boolean,
  pageCount: number,
  error?: string
}

Finding {
  id: string,
  category: "data-collected" | "sharing-sale" | "retention" | "rights" | "other",
  title: string, summary: string,
  severity: "high" | "medium" | "low",
  severityReason: string,
  citation: { docId: string, anchorId: string, quote: string },
  uncertain?: boolean
}

RecommendedAction {
  id: string, title: string, detail: string,
  kind: "in-site-setting" | "contact-site" | "legal-right" | "avoid-service",
  relatedFindingIds: string[]
}

AnalysisResult {
  schemaVersion: number, promptVersion: string,
  domain: string, generatedAt: string,          // ISO
  provider: string, model: string,
  overall: string,                              // 1-3 sentence summary
  dataCollected: { category: string, examples: string[], citation?: Citation }[],
  sharing: Finding[], retention: Finding[],
  rights: { name: string, available: boolean, citation?: Citation }[],
  findings: Finding[],                          // severity-ranked
  actions: RecommendedAction[],
  sources: { docId: string, url: string, type: string, title?: string }[],
  partial: boolean, insufficientEvidence: boolean, truncated: boolean
}

AnalysisState {
  runId: string, tabId?: number, domain: string,
  stage: "idle" | "discovering" | "extracting" | "analyzing" | "complete" | "cancelled" | "error",
  status: "idle" | "running" | "done" | "error" | "cancelled",
  progress: { documentsTotal?: number, documentsDone?: number, message?: string },
  result?: AnalysisResult,
  error?: { code: string, message: string, recoverable: boolean, stage?: string },
  updatedAt: string
}

CacheEntry {
  key: string,                          // registrable domain
  result: AnalysisResult,
  createdAt: string, expiresAt: string,
  configSignature: string               // `${provider}|${model}|${promptVersion}`
}
```

### D4 — Message protocol between UI and background

The side panel and options page are stateless views over background state. They call the service worker via `chrome.runtime.sendMessage` and subscribe to state via `chrome.storage.onChanged`.

```
UI  -> SW : ANALYZE_START { tabId, domain, force? }
UI  -> SW : ANALYZE_CANCEL { runId }
UI  -> SW : ANALYSIS_GET { tabId, domain }
UI  -> SW : DISCOVERY_SET_MANUAL_URL { runId, url }
UI  -> SW : PROVIDER_TEST { provider, model, apiKey }
UI  -> SW : SETTINGS_GET / SETTINGS_SAVE
SW  -> UI : ANALYSIS_STATE { state }        (also persisted; UI re-reads on open)
```

The service worker persists `AnalysisState` to `chrome.storage.local` on every transition, so a killed worker can report the last state and the UI can resume. Alternatives: `postMessage` port only (lost on worker death) and keeping state in the side panel (lost on close).

### D5 — Extraction runs in an offscreen document

Because the service worker has no DOM, fetched HTML and PDFs are parsed in a `chrome.offscreen` document (`offscreen/offscreen.html` + `offscreen/offscreen.js`) that owns `DOMParser` and a vendored PDF reader. The service worker fetches bytes (host permissions bypass CORS for granted origins), then asks the offscreen document to extract text and anchors.

Alternatives considered: injecting a content script into a hidden tab (heavier, visible side effects) and a pure-JS HTML parser in the worker (still needs a shipped parser, no DOM convenience). Offscreen is the smallest correct surface.

### D6 — Local storage for secrets and cache, sync for preferences

- API key and provider config: `chrome.storage.local` (never synced; a secret should not travel through the user's Google account).
- Analysis cache: `chrome.storage.local`, bounded by entry count with oldest-first eviction.
- Non-secret UI preferences: `chrome.storage.sync` where small and safe.
- In-flight `AnalysisState`: `chrome.storage.local`, overwritten on each transition.

Alternative: `storage.sync` for everything (risks syncing the key and large cache over quota).

### D7 — Structured output with validation and bounded chunking

Analysis uses a versioned prompt that supplies the model with the extracted sections and their allowed `anchorId`s, and requires JSON matching the `AnalysisResult` schema. The response is parsed and validated; on failure the system retries a bounded number of times, then reports an analysis error (per the spec, no unvalidated output is shown). Citations are post-validated: each `anchorId` must exist and each `quote` must be a normalized substring of that anchor's text, or the finding is dropped.

Large documents use a map-reduce strategy: split by anchors into chunks under the input bound, summarize each chunk into partial findings, then synthesize a final result. `promptVersion` is a constant bumped whenever the prompt or schema changes, which also invalidates the cache (D8).

Alternatives: free-text summarization (not validatable, no citations) and sending entire documents (unbounded cost, over context limits).

### D8 — Cache validity keyed by config signature

A cache entry is served only when its `configSignature` matches the current `${provider}|${model}|${promptVersion}` and it is within the freshness window. Otherwise it is treated as stale/invalid and a re-run is offered (see `analysis-cache` spec). Re-analysis keeps the prior entry until the new result succeeds.

### D9 — Side panel as the primary surface

The popup remains a small launcher; it opens the side panel (`chrome.sidePanel`) for the active tab. The digest is rendered with plain DOM and a small render helper; no framework, no bundler. State comes from `ANALYSIS_STATE` and cached reads.

### D10 — Registrable-domain keying

Cache and runs are keyed by the site's registrable domain. A compact public-suffix helper is vendored in `lib/psl.js` with a fallback to the hostname when the suffix is unknown, so `www.example.com` and `app.example.com` resolve consistently. Alternative: raw hostname (fragments the cache and re-charges the user per subdomain).

## Risks / Trade-offs

- **LLM hallucinated clauses** → every finding requires a resolvable anchor + quote; untraceable findings are dropped; the UI always shows the not-legal-advice notice.
- **Huge documents blow the token budget** → per-run input budget, map-reduce chunking, truncation recorded in the result, and caching. Trade-off: a very long policy may be summarized less precisely.
- **Service worker killed mid-run** → state persisted to `storage.local` on each transition; a restarted worker reports the last state and the UI offers retry.
- **API key is readable by a local attacker** → key stored locally, masked in UI, excluded from logs and cache. Accepted for v1 (personal use); a hosted backend removes the key from the client later.
- **Cross-origin fetch limits** → require `host_permissions` for candidate origins; a non-permitted URL is reported as not fetched rather than silently failing.
- **Offscreen/PDF complexity** → isolate extraction in its own track; HTML path can ship first, PDF behind a flag if the vendored reader needs more time.
- **Provider differences (JSON mode, context limits)** → provider abstraction with per-provider capabilities; analysis degrades to prompt-only JSON with validation rather than assuming a feature.
- **Parallel tracks drift from contracts** → Track 0 freezes `lib/contracts.js` and ships mock factories; Track I validates each track against the same contract tests.

## Migration Plan

1. **Track 0** lands contracts, messaging, storage, permissions, and module skeletons; extension still loads but features are inert.
2. Tracks A–G land independently behind their modules; no user-visible change until orchestration and UI are wired.
3. **Track I** wires end-to-end, runs `npm run check`/`npm run lint`, and manually verifies load-unpacked.
4. Rollback is trivial: the extension reloads from the prior folder state; because there is no backend or migration, reverting the commit restores the boilerplate. Cache is disposable (`analysis-cache` spec allows clearing).

## Open Questions

- Exact default freshness window and cache entry count (deferrable; start at 7 days and 50 domains).
- Default model per provider (deferrable; expose in settings and ship conservative defaults).
- Whether to ship PDF support in the first integration pass or immediately after (deferrable; the HTML path is independent and the offscreen boundary already isolates PDF).
