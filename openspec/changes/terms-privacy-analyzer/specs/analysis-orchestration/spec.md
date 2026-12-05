# Spec Delta

## Purpose

Coordinate a single analysis run across discovery, extraction, analysis, and cache, so the UI sees one consistent lifecycle with progress, partial results, cancellation, and recoverable errors.

## ADDED Requirements

### Requirement: Run a single analysis lifecycle

The system SHALL drive an analysis through ordered stages: discover, extract, analyze, and complete. It MUST expose the current stage and MUST NOT run more than one analysis for the same tab at a time.

#### Scenario: Happy path
- **WHEN** the user starts an analysis with consent and a valid provider
- **THEN** the run moves through discovery, extraction, and analysis to a completed result

#### Scenario: Duplicate start is prevented
- **WHEN** an analysis is already running for the active tab and the user starts another
- **THEN** the system does not start a second run and reports that one is in progress

### Requirement: Report progress and transition states

The system SHALL report each stage transition and MUST surface enough detail for the digest to show meaningful progress, including which stage is active and how many documents are being processed.

#### Scenario: Stage changes are reported
- **WHEN** the run moves from discovery to extraction
- **THEN** the system emits a state update naming extraction as the active stage

#### Scenario: Document progress is visible
- **WHEN** multiple documents are being extracted
- **THEN** the state update reports how many documents have completed extraction

### Requirement: Guard prerequisites

The system MUST block a run before any provider request when consent is missing, the provider is unconfigured, or the API key is absent or unverified, and MUST tell the user which prerequisite failed.

#### Scenario: Missing API key
- **WHEN** the user starts an analysis without a configured API key
- **THEN** the run stops before discovery or provider use and points the user to provider settings

#### Scenario: Missing consent
- **WHEN** the user starts an analysis without consent
- **THEN** the run stops before sending any document text and requests consent

### Requirement: Use cache unless forced

The system SHALL consult the analysis cache before starting discovery and MUST reuse a valid cached result unless the user requested a forced re-analysis.

#### Scenario: Valid cache hit
- **WHEN** a valid cached analysis exists for the current domain and the user did not force a re-run
- **THEN** the run completes immediately from cache without discovery or provider requests

#### Scenario: Forced run ignores cache
- **WHEN** the user requests a forced re-analysis
- **THEN** the run proceeds through all stages even if a valid cached result exists

### Requirement: Support cancellation

The system SHALL let the user cancel an in-progress run and MUST stop starting new provider requests once cancellation is requested.

#### Scenario: User cancels
- **WHEN** the user cancels a run during analysis
- **THEN** the run ends in a cancelled state and no further provider requests are started

#### Scenario: In-flight request completes after cancel
- **WHEN** a provider request that was already in flight completes after cancellation
- **THEN** the system discards the result and keeps the cancelled state

### Requirement: Surface partial results and recoverable errors

When some stages succeed and others fail, the system SHALL complete with partial results where the remaining evidence is sufficient, and MUST distinguish recoverable failures from fatal ones with a next action.

#### Scenario: One document fails
- **WHEN** one document fails extraction but the others are analyzed successfully
- **THEN** the run completes with partial results and a recoverable notice naming the failed document

#### Scenario: Fatal analysis error
- **WHEN** the provider is unreachable during analysis
- **THEN** the run ends in an error state with a retry action and does not overwrite a good cached result

### Requirement: Enforce timeouts and bounds

The system SHALL enforce a configurable timeout per stage and a bound on concurrent requests, and MUST end a run with a clear timeout error when a stage exceeds its bound.

#### Scenario: Stage timeout
- **WHEN** extraction exceeds the configured stage timeout
- **THEN** the run ends in a timeout state and identifies the stage that timed out

#### Scenario: Concurrency is bounded
- **WHEN** many documents are processed at once
- **THEN** the number of simultaneous fetches or provider requests does not exceed the configured bound
