# Spec Delta

## Purpose

Let the user choose and configure the LLM provider that performs analysis, keep the API key on the user's machine, and record the consent required before any document text leaves the browser.

## ADDED Requirements

### Requirement: Configure provider, model, and key

The system SHALL let the user select a supported provider, choose a model for that provider, and enter an API key. It MUST persist these settings across browser sessions.

#### Scenario: Save a valid configuration
- **WHEN** the user selects a provider, chooses a model, and saves an API key
- **THEN** the settings are stored and become available to the analysis stage

#### Scenario: Incomplete configuration
- **WHEN** the user saves settings without a provider, model, or key
- **THEN** the system keeps the settings incomplete and prevents analysis from starting

### Requirement: Protect the API key at rest and in the UI

The system MUST store the API key locally and MUST NOT display the full key after it is saved. The key MUST NOT be written to logs or included in cached analysis results.

#### Scenario: Key is masked after save
- **WHEN** the user returns to the settings page after saving a key
- **THEN** the key is shown masked and cannot be read in full from the interface

#### Scenario: Key never appears in logs
- **WHEN** the system logs provider requests or errors
- **THEN** the log output contains no API key value

### Requirement: Verify connectivity

The system SHALL let the user test the configured provider and key, and MUST report success or a user-readable failure without saving an invalid configuration as usable.

#### Scenario: Successful test
- **WHEN** the user tests a valid provider, model, and key
- **THEN** the system reports that the connection works

#### Scenario: Failed test
- **WHEN** the user tests an invalid key or unavailable model
- **THEN** the system reports a readable error and marks the configuration as unverified

### Requirement: Require consent before sending text

The system MUST require explicit user consent before the first analysis sends document text to a third-party provider. Consent MUST be persisted and MUST be revocable.

#### Scenario: First analysis asks for consent
- **WHEN** the user starts an analysis and has not yet consented to sending text to the provider
- **THEN** the system asks for consent before any document text is sent

#### Scenario: Consent revoked
- **WHEN** the user revokes consent in settings
- **THEN** the system prevents further analysis until consent is granted again

### Requirement: Allow clearing sensitive state

The system SHALL let the user clear the stored API key and reset provider settings, and MUST invalidate cached results that depended on the cleared configuration.

#### Scenario: Clear API key
- **WHEN** the user clears the stored API key
- **THEN** the key is removed and analysis is blocked until a key is configured again

#### Scenario: Reset settings
- **WHEN** the user resets provider settings
- **THEN** the system returns provider configuration to defaults and invalidates analyses produced under the old settings
