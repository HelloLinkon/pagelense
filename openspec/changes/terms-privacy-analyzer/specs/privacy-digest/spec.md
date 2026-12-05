# Spec Delta

## Purpose

Present an analysis as a scannable "privacy nutrition label" so a user can understand what matters, what to watch for, and what to do in seconds, while trusting every claim through citations.

## ADDED Requirements

### Requirement: Scannable summary first

The system SHALL present the most important information first: a short overall summary, the highest-severity findings, the categories of data collected, the user's rights, and the recommended actions. Detailed text MUST be secondary or expandable.

#### Scenario: Digest opens with top items
- **WHEN** the digest is displayed for a completed analysis
- **THEN** the top of the view shows the overall summary and the highest-severity findings before any long-form text

#### Scenario: Empty categories are omitted
- **WHEN** a category has no findings
- **THEN** the digest omits that category instead of showing an empty placeholder

### Requirement: Show severity and rationale

The system SHALL visually distinguish high, medium, and low severity findings, and MUST show the short rationale for each finding's severity.

#### Scenario: Severity is visually distinct
- **WHEN** high- and low-severity findings are displayed together
- **THEN** they are distinguishable by a label and styling that do not rely on color alone

#### Scenario: Rationale is available
- **WHEN** the user views a finding
- **THEN** the digest shows why that finding received its severity

### Requirement: Expose citations

The system SHALL make every finding's citation expandable and MUST let the user open the cited source document. Quoted text shown in the digest MUST match the extracted source passage.

#### Scenario: Expand a citation
- **WHEN** the user expands a finding's citation
- **THEN** the digest shows the quoted passage and the source document name

#### Scenario: Open the source
- **WHEN** the user activates a citation's source link
- **THEN** the browser opens the source document at the cited location where possible

### Requirement: Always show the legal disclaimer

The digest MUST display a "not legal advice" notice wherever analysis results are shown, including partial and cached results.

#### Scenario: Disclaimer on results
- **WHEN** any analysis result is displayed
- **THEN** the not-legal-advice notice is visible without the user opening a separate page

#### Scenario: Disclaimer on cached results
- **WHEN** a cached result is displayed
- **THEN** the not-legal-advice notice is still shown alongside the timestamp

### Requirement: Show a state for every outcome

The digest SHALL provide distinct, actionable views for: unconfigured provider, ready to analyze, analyzing with progress, partial results, no documents found, insufficient evidence, analysis error, and completed result. Each state MUST offer the next action the user can take.

#### Scenario: Provider not configured
- **WHEN** the user opens the digest without a configured provider or API key
- **THEN** the digest explains what is missing and links to LLM provider settings

#### Scenario: Analysis in progress
- **WHEN** an analysis run is in progress
- **THEN** the digest shows the current stage and does not present partial findings as final

#### Scenario: No documents found
- **WHEN** discovery finds no legal documents
- **THEN** the digest explains this and offers manual document selection

#### Scenario: Partial results
- **WHEN** one document failed but analysis completed for the others
- **THEN** the digest shows the result with a clear notice of which document is missing

### Requirement: Provide an entry point and surface

The system SHALL expose the digest from the extension's popup and MUST provide it a surface large enough for a structured report, using the browser side panel.

#### Scenario: Open from popup
- **WHEN** the user clicks the analyze action in the popup
- **THEN** the side panel opens on the privacy digest for the active tab

#### Scenario: Reopen keeps context
- **WHEN** the user reopens the side panel for the same tab
- **THEN** the digest shows the existing or cached result for that domain rather than starting over

### Requirement: Accessible and keyboard operable

The digest MUST be operable by keyboard and expose findings, severities, and citations to assistive technologies.

#### Scenario: Keyboard navigation
- **WHEN** the user navigates the digest with the keyboard
- **THEN** every actionable element is reachable and focus is visible

#### Scenario: Screen reader labels
- **WHEN** a finding and its severity are rendered
- **THEN** assistive technology receives a label that includes the finding and its severity
