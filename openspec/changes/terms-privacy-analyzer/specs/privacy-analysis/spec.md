# Spec Delta

## Purpose

Convert extracted legal text into a structured, citation-backed analysis of what the website does with the user's data and what the user can do about it, using the configured LLM provider.

## ADDED Requirements

### Requirement: Produce a structured analysis result

The system SHALL produce an analysis result containing: data collected (categorized), sharing and sale of data, retention, user rights, notable clauses, severity-ranked findings, and recommended actions. The result MUST be validated against a fixed schema before it is shown or cached.

#### Scenario: Complete analysis
- **WHEN** extracted text for privacy and terms documents is available and the provider returns a valid response
- **THEN** the system returns a schema-valid result covering every required category

#### Scenario: Invalid provider output
- **WHEN** the provider response does not conform to the required schema
- **THEN** the system rejects the response and reports an analysis error instead of showing partial unvalidated output

### Requirement: Cite every finding

Every finding and action the system reports MUST reference at least one source passage using a document anchor and quoted text. A finding without a resolvable citation MUST be dropped rather than shown.

#### Scenario: Finding with a citation
- **WHEN** the model reports that the site shares data with advertisers
- **THEN** the finding includes the document, anchor, and quoted passage that support it

#### Scenario: Untraceable finding is dropped
- **WHEN** the model reports a finding whose citation cannot be resolved to extracted text
- **THEN** the system drops that finding and does not present it as confirmed

### Requirement: Rank findings by severity

The system SHALL assign each finding a severity of high, medium, or low and MUST order findings so higher-severity items appear first, with a rationale for each severity.

#### Scenario: High-severity items lead
- **WHEN** an analysis contains a high-severity finding and several low-severity findings
- **THEN** the high-severity finding appears first in the result and in the digest

#### Scenario: Severity has a rationale
- **WHEN** a finding is assigned a severity
- **THEN** the result includes a short, user-readable reason for that severity

### Requirement: Recommend concrete actions

The system SHALL produce recommended actions that are specific and achievable by the user, and MUST distinguish actions the user can take on the site from actions that require contacting the site or choosing a different service.

#### Scenario: Action available in site settings
- **WHEN** the analysis identifies an opt-out the user can perform in site settings
- **THEN** the recommended action names the setting and where to find it

#### Scenario: Action requires contacting the site
- **WHEN** the only available remedy is contacting the site or exercising a legal right
- **THEN** the recommended action explains the request the user can make without presenting it as a guaranteed outcome

### Requirement: Handle insufficient or ambiguous text

The system SHALL report when extracted text is too short, too noisy, or missing a document type, and MUST NOT present a confident analysis built on insufficient evidence.

#### Scenario: Missing documents
- **WHEN** no privacy document is available for analysis
- **THEN** the system returns an insufficient-evidence result that explains what is missing and offers manual document selection

#### Scenario: Ambiguous clause
- **WHEN** a clause is ambiguous about data sharing
- **THEN** the result marks the finding as uncertain and explains the ambiguity rather than asserting a definite conclusion

### Requirement: Bound analysis cost and input size

The system SHALL bound the amount of legal text sent to the provider per run by chunking or summarizing input, and MUST record when a document was truncated for the provider.

#### Scenario: Very large document
- **WHEN** the extracted legal text exceeds the configured input bound
- **THEN** the system reduces it using the configured strategy and records that the input was reduced

#### Scenario: Analysis stays within budget
- **WHEN** a run is started with the default configuration
- **THEN** the number of provider requests and total input size stay within the configured run budget
