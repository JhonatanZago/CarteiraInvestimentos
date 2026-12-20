# Controlled Refactoring

## ADDED Requirements

### Requirement: Stage-gated frontend work
Each refactoring stage MUST have a baseline, independent acceptance criteria, focused evidence, regression checks, and explicit approval before the next stage begins.

#### Scenario: Finish the audit stage
- **WHEN** Etapa 22.1 completes
- **THEN** the system remains unchanged, the audit artifacts exist, OpenSpec strict passes, and later implementation stages remain pending

### Requirement: Preserve sources of truth
The React audit and later changes MUST preserve Angular functional behavior, backend contracts, authentication, authorization, financial rules, and the immutable visual reference.

#### Scenario: Compare functional sources
- **WHEN** Angular and React route/API inventories are compared
- **THEN** every discrepancy is classified with evidence and no missing behavior is replaced by a mock or invented endpoint

### Requirement: Browser-backed baseline
The audit MUST inspect the actually served React builds with Chromium using the reference dimensions, both themes, computed styles, route outcomes, console/network evidence, and screenshots.

#### Scenario: Capture a protected route without a session
- **WHEN** a protected route is opened without an authenticated session
- **THEN** the existing redirect is recorded as a blocked capture and no credentials or operational data are fabricated
