# Spec Delta

## Purpose

Turn raw legal documents into clean, sectioned text with stable anchors, so downstream analysis can read the right content and cite exact clauses back to the user.

## ADDED Requirements

### Requirement: Fetch candidate documents

The system SHALL fetch each accepted candidate document and MUST support HTML and PDF responses. Fetches MUST occur only for the accepted candidate URLs and MUST respect the extension's granted host permissions.

#### Scenario: HTML document is fetched
- **WHEN** an accepted candidate returns an HTML response
- **THEN** the system passes the response body to HTML content extraction

#### Scenario: PDF document is fetched
- **WHEN** an accepted candidate returns a PDF response
- **THEN** the system extracts the PDF text and passes it to text normalization

#### Scenario: Fetch is not permitted
- **WHEN** a candidate URL is outside the granted host permissions
- **THEN** the system reports the document as not fetched rather than attempting a disallowed request

### Requirement: Strip boilerplate and isolate main content

The system SHALL remove navigation, headers, footers, ads, and unrelated chrome from fetched HTML and MUST retain the main legal content, including headings and list structure.

#### Scenario: Navigation is removed
- **WHEN** a fetched legal page contains a site navigation menu and a policy body
- **THEN** the extracted text contains the policy body and excludes the navigation menu

#### Scenario: Headings are preserved
- **WHEN** a legal document uses headings to group clauses
- **THEN** the extracted text retains those headings as section boundaries

### Requirement: Produce stable source anchors

The system SHALL assign every extracted section a stable anchor that identifies its document and position, and MUST make the anchor resolvable to a quoted passage for citation.

#### Scenario: Finding can cite an anchor
- **WHEN** analysis references a passage from an extracted document
- **THEN** the passage resolves to a stable anchor and the original document URL with a locator the user can open

#### Scenario: Re-extraction keeps anchors stable
- **WHEN** the same document is extracted again without its content changing
- **THEN** the same sections receive the same anchors

### Requirement: Follow multi-page documents

The system SHALL follow pagination or "next page" links within a legal document up to a bounded number of pages and MUST record when the bound was reached.

#### Scenario: Multi-page policy is combined
- **WHEN** a privacy policy is split across linked pages
- **THEN** the system combines the pages into one document in reading order

#### Scenario: Page bound is reached
- **WHEN** a legal document exceeds the configured page bound
- **THEN** the system stops following pages and marks the document as truncated

### Requirement: Report extraction failures and partial results

The system SHALL report each document as extracted, partial, or failed, and MUST allow a run to continue when at least one required document was extracted.

#### Scenario: One document fails
- **WHEN** a terms document fails to fetch but a privacy document extracts successfully
- **THEN** the system marks terms as failed, marks privacy as extracted, and continues the run with a partial-results notice

#### Scenario: All documents fail
- **WHEN** every accepted document fails extraction
- **THEN** the system reports extraction failure and does not start analysis
