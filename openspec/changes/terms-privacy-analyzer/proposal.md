# Proposal

## Why

Terms of Service and privacy policies are long, dense, and written to be skimmed past. People accept them without knowing what data is collected, who it is shared with, how long it is kept, or which rights they can exercise. `pageLense` can turn the current website's legal text into a short, scannable brief — what matters, what to watch out for, and what the user can actually do — while citing the exact source clauses so the result is trustworthy rather than a confident guess.

## What Changes

- Add the ability to **discover** the active site's terms, privacy, and cookie documents automatically (footer links, URL heuristics, sitemap), with a manual "analyze this page" fallback.
- Add **extraction** of those documents into clean, sectioned text with stable source anchors, including multi-page HTML and PDF inputs.
- Add **LLM-backed analysis** that produces a structured, citation-backed result: data collected, sharing/sale, retention, user rights, notable clauses, severity-ranked findings, and recommended actions.
- Add **presentation** of the result as a scannable "privacy nutrition label" in the extension UI (side panel), with citations, severity, and a not-legal-advice notice.
- Add **domain-keyed caching** with freshness metadata and a manual re-analysis action.
- Add **LLM provider configuration** (provider, model, bring-your-own API key) with consent and privacy controls.
- Add an **orchestration** state machine that drives one analysis run end to end and exposes progress, partial results, and recoverable errors.

**Scope assumptions for this change (v1):**
- Personal / small-audience use with a **bring-your-own API key** stored locally; no hosted backend or accounts.
- **Risk-focused** analysis (what matters and what to do), not a full clause-by-clause restatement.
- **Side panel** is the primary surface; the popup links into it.
- Every finding must carry at least one **citation** to extracted text; the UI states "not legal advice".

## Capabilities

### New Capabilities

- `legal-document-discovery`: Locates the terms of service, privacy policy, and cookie policy for the active site from footer links and URL heuristics, with a manual fallback, returning ranked document candidates.
- `legal-document-extraction`: Fetches and normalizes discovered documents into clean, sectioned text with stable anchors, handling multi-page HTML and PDF inputs and exposing extraction failures explicitly.
- `privacy-analysis`: Converts extracted legal text into a structured, citation-backed analysis (data collected, sharing/sale, retention, rights, notable clauses, severity-ranked findings, recommended actions) using the configured LLM provider.
- `analysis-cache`: Stores and retrieves analysis results keyed by site domain, with freshness metadata, explicit invalidation, and manual re-analysis.
- `privacy-digest`: Presents an analysis result as a scannable "privacy nutrition label" in the extension UI, including severity, expandable citations, source links, empty/partial/error states, and the not-legal-advice notice.
- `llm-provider-config`: Lets the user configure the LLM provider, model, and API key, and records consent/privacy choices used before any document text leaves the browser.
- `analysis-orchestration`: Coordinates a single analysis run across discovery, extraction, analysis, and cache, exposing progress states, partial results, and recoverable errors to the UI.

### Modified Capabilities

<!-- None: this is the first set of specs for the project. -->

- None.

## Impact

- **Manifest / permissions:** add `host_permissions` (or runtime `activeTab` + `scripting`) for fetching legal documents cross-origin, plus `sidePanel`; keep `storage` for settings, API key, and cache. Network egress to the chosen LLM API is required and must be declared.
- **New modules:** document discovery, extraction, analysis (prompting + schema validation), cache, orchestration, and side-panel UI. Existing boilerplate (`background/service-worker.js`, `popup/*`, `options/*`, `content/*`) is extended, not replaced.
- **New shared contracts:** `DocumentCandidate`, `ExtractedDocument`, `AnalysisResult`, `AnalysisState` — defined in `design.md` so workstreams can be built in parallel against stable interfaces.
- **Privacy / security:** API key lives in `chrome.storage` (not safe against a hostile local user; acceptable for v1), document text is sent to a third-party LLM, and consent is required before the first run.
- **Dependencies:** an LLM provider SDK or direct `fetch` (no bundler), HTML→text extraction, and optional PDF text extraction. All shipped code must be local (MV3 forbids remote code).
- **Cost:** legal documents can be large; chunking/summarization and caching are required to keep analysis bounded.
