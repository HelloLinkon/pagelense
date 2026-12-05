# Track 0 — Foundation

This track establishes the shared contracts and messaging protocol used by all other tracks. It mirrors `openspec/changes/terms-privacy-analyzer/design.md` (D3/D4).

## Shared contracts (`lib/contracts.js`)

The following typedefs are the parallelism boundary. Every track imports them; mock factories live beside them for tests.

- `DocumentCandidate` — discovered legal-document URL candidate.
  - Fields: `url`, `type` (`terms|privacy|cookies|other`), `confidence` (0..1), `source` (`page-link|url-heuristic|manual`), optional `title`.
- `ExtractionAnchor` — stable citation anchor into normalized extracted text.
  - Fields: `anchorId` (`${docId}:s${ordinal}`), `section`, `start`, `end`, `text`.
- `ExtractedDocument` — fetched/normalized document with anchors.
  - Fields: `docId`, `url`, `type`, `status` (`extracted|partial|failed`), optional `title`, `text`, `anchors[]`, `truncated`, `pageCount`, optional `error`.
- `Citation` — reference to extracted evidence.
  - Fields: `docId`, `anchorId`, `quote`.
- `Finding` — citation-backed analysis finding.
  - Fields: `id`, `category` (`data-collected|sharing-sale|retention|rights|other`), `title`, `summary`, `severity` (`high|medium|low`), `severityReason`, `citation`, optional `uncertain`.
- `RecommendedAction` — concrete user action.
  - Fields: `id`, `title`, `detail`, `kind` (`in-site-setting|contact-site|legal-right|avoid-service`), `relatedFindingIds[]`.
- `AnalysisResult` — schema-validated analysis output.
  - Fields: `schemaVersion`, `promptVersion`, `domain`, `generatedAt`, `provider`, `model`, `overall`, `dataCollected[]`, `sharing[]`, `retention[]`, `rights[]`, `findings[]`, `actions[]`, `sources[]`, `partial`, `insufficientEvidence`, `truncated`.
- `AnalysisState` — persisted run/UI state.
  - Fields: `runId`, optional `tabId`, `domain`, `stage` (`idle|discovering|extracting|analyzing|complete|cancelled|error`), `status` (`idle|running|done|error|cancelled`), `progress` (`documentsTotal?`, `documentsDone?`, `message?`), optional `result`, optional `error` (`code`, `message`, `recoverable`, `stage?`), `updatedAt`.
- `CacheEntry` — domain-keyed cached analysis.
  - Fields: `key` (registrable domain), `result`, `createdAt`, `expiresAt`, `configSignature` (`${provider}|${model}|${promptVersion}`).

Runtime validators are exported for each contract (`validateDocumentCandidate`, `validateExtractionAnchor`, `validateExtractedDocument`, `validateCitation`, `validateFinding`, `validateRecommendedAction`, `validateAnalysisResult`, `validateAnalysisState`, `validateCacheEntry`) plus `assertValid()`. Mock factories (`makeDocumentCandidate`, `makeExtractionAnchor`, `makeExtractedDocument`, `makeCitation`, `makeFinding`, `makeRecommendedAction`, `makeAnalysisResult`, `makeAnalysisState`, `makeCacheEntry`) support tests.

## Message protocol (`lib/messaging.js`)

UI/background messages use `chrome.runtime.sendMessage`. State is also persisted to `chrome.storage.local` so a killed service worker or reopened side panel can recover (D4).

UI -> service worker:
- `ANALYZE_START` `{ tabId, domain, force? }`
- `ANALYZE_CANCEL` `{ runId }`
- `ANALYSIS_GET` `{ tabId?, domain }`
- `DISCOVERY_SET_MANUAL_URL` `{ runId, url }`
- `PROVIDER_TEST` `{ provider, model, apiKey }`
- `SETTINGS_GET` `{}`
- `SETTINGS_SAVE` `{ settings }`

Service worker -> UI:
- `ANALYSIS_STATE` `{ state }` (best-effort live update; storage is source of truth)

Internal service worker <-> offscreen:
- `OFFSCREEN_PING` `{}`
- `OFFSCREEN_EXTRACT_HTML` `{ requestId, url, html }`
- `OFFSCREEN_EXTRACT_PDF` `{ requestId, url, bytes }`

`validateMessage()` enforces known type and required fields. `broadcastState()` persists `analysisState` and a domain-keyed copy, then attempts a runtime message.

## Storage/config helpers

- `lib/storage.js` — typed local/sync get/set/remove, schema version guard, `maskApiKey()`, `isMaskedApiKey()`, `redactForLog()`. API keys/cache stay local.
- `lib/config.js` — defaults (provider/model/freshness/cache/timeout/budgets) and `buildConfigSignature()`.
- `lib/prompts.js` — `PROMPT_VERSION`, `SCHEMA_VERSION`, analysis schema constant, prompt builder skeleton.
- `lib/psl.js` — registrable-domain resolver with hostname fallback and multi-part suffix handling.

## Verification

- `npm run check` — syntax-checks extension modules.
- `npm test` — runs Node unit tests (`tests/`).
