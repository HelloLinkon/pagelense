# Spec Delta

## Purpose

Avoid repeated cost and latency by storing analysis results per site domain and serving them again until they are stale, invalidated, or the user asks for a fresh run.

## ADDED Requirements

### Requirement: Cache results by domain

The system SHALL store a completed analysis keyed by the site's registrable domain and MUST record at least the analysis result, the source document URLs, and the time it was produced.

#### Scenario: Second visit uses cache
- **WHEN** the user opens the extension on a domain that already has a cached analysis
- **THEN** the system serves the cached result without calling the provider

#### Scenario: Different subdomains
- **WHEN** analyses exist for `www.example.com` and `app.example.com`
- **THEN** the system resolves both to the same registrable domain key or clearly separates them by an explicit rule

### Requirement: Show freshness of cached results

The system SHALL show when a cached analysis was produced and MUST make it clear that the result may be outdated.

#### Scenario: Cached result has a timestamp
- **WHEN** a cached analysis is displayed
- **THEN** the digest shows the date the analysis was produced

#### Scenario: Stale result is marked
- **WHEN** a cached analysis is older than the configured freshness window
- **THEN** the digest marks it as stale and offers a re-run

### Requirement: Invalidate on relevant change

The system SHALL invalidate a cached analysis when the provider, model, or analysis prompt version that produced it no longer matches the current configuration. The system MUST NOT serve a result produced under incompatible settings as if it were current.

#### Scenario: Model changed
- **WHEN** the user changes the configured model and a cached result was produced by the previous model
- **THEN** the system treats the cached result as invalid and offers to re-run the analysis

#### Scenario: Prompt version changed
- **WHEN** the analysis prompt version changes after a result was cached
- **THEN** the system does not serve the old result as current

### Requirement: Manual re-analysis

The system SHALL let the user force a fresh analysis for the current domain, and MUST bypass the cache for that run while keeping the previous result available until the new one succeeds.

#### Scenario: User requests fresh analysis
- **WHEN** the user triggers re-analysis on a domain with a cached result
- **THEN** the system runs the full pipeline and does not short-circuit from cache

#### Scenario: Re-analysis fails
- **WHEN** a forced re-analysis fails
- **THEN** the system keeps the previous cached result available and reports the failure

### Requirement: Bound cache storage

The system SHALL bound how many cached analyses it retains and MUST evict the oldest results first when the bound is exceeded.

#### Scenario: Cache is full
- **WHEN** storing a new analysis would exceed the configured cache limit
- **THEN** the system removes the oldest cached entries to make room

#### Scenario: Cache can be cleared
- **WHEN** the user clears cached analyses in settings
- **THEN** the system removes all stored analyses and reports success
