# Spec Delta

## Purpose

Locate the legal documents that govern the active website — terms of service, privacy policy, and cookie policy — so the analyzer can fetch and review the correct text instead of guessing.

## ADDED Requirements

### Requirement: Discover legal documents from the active page

The system SHALL scan the active tab's page for links that indicate terms of service, privacy policy, or cookie policy documents, using link text, URL path, and URL host as signals. The system MUST return each link as a candidate with its URL, type classification, and confidence.

#### Scenario: Footer links are found
- **WHEN** the active page contains footer links labeled "Privacy Policy" and "Terms of Service"
- **THEN** the system returns two candidates classified as privacy and terms with high confidence

#### Scenario: Page has no legal links
- **WHEN** the active page contains no link whose text or URL indicates a legal document
- **THEN** the system returns an empty candidate list and reports that discovery found nothing on the page

### Requirement: Classify and rank candidates

The system SHALL classify each candidate as one of terms, privacy, cookies, or other, and SHALL rank candidates so that at least one privacy and one terms document are preferred for analysis. A URL whose path matches a known legal pattern (for example `/privacy`, `/terms`, `/cookies`, `/legal`) MUST rank above an unrelated link.

#### Scenario: Legal-path URLs outrank generic links
- **WHEN** a page links both to `/about` and to `/legal/privacy`
- **THEN** the `/legal/privacy` candidate is ranked above `/about` and classified as privacy

#### Scenario: Duplicate documents are collapsed
- **WHEN** the same document URL appears in multiple links on the page
- **THEN** the system returns it once with the highest confidence among its occurrences

### Requirement: Fall back to known URL patterns

When page-level discovery yields neither a privacy nor a terms candidate, the system SHALL probe common legal-document URL patterns against the active site's origin before reporting failure.

#### Scenario: No links but a known privacy path exists
- **WHEN** the page exposes no legal links and a request to the site's `/privacy` path succeeds
- **THEN** the system returns that URL as a privacy candidate

#### Scenario: Fallback paths do not exist
- **WHEN** the page exposes no legal links and no probed pattern resolves to a document
- **THEN** the system reports discovery as unsuccessful for the site

### Requirement: Manual document selection

The system SHALL let the user supply or select a document URL manually, and MUST treat a manually supplied URL as an accepted candidate regardless of automatic discovery results.

#### Scenario: User supplies a URL
- **WHEN** the user provides a URL for a document that automatic discovery did not find
- **THEN** the system accepts it as a candidate and makes it available for extraction

#### Scenario: Manual URL is invalid
- **WHEN** the user provides a URL that cannot be fetched or is not a legal document
- **THEN** the system rejects it, keeps prior candidates, and shows an error explaining why

### Requirement: Report discovery outcome

The system SHALL report a discovery outcome of complete, partial, or none, and MUST include enough detail for the user to understand what was found, what was missing, and what can be done next.

#### Scenario: Both privacy and terms found
- **WHEN** discovery finds at least one privacy and one terms candidate
- **THEN** the outcome is complete and both documents are available for analysis

#### Scenario: Only one document type found
- **WHEN** discovery finds a privacy candidate but no terms candidate
- **THEN** the outcome is partial and the system names the missing document type as an available manual step
