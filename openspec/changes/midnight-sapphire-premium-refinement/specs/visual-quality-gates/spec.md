# Spec Delta

## Purpose

Garantir que o refinamento visual seja avaliado por screenshots, interação real no Chromium, testes e evidências rastreáveis, sem declarar aprovação quando a referência oficial estiver bloqueada.

## ADDED Requirements

### Requirement: Record a reference-aware difference matrix
The project SHALL record PASS, PARTIAL, FAIL, or BLOCKED per visual component and SHALL identify which official reference artifact supports each comparison.

#### Scenario: Official reference is absent
- **WHEN** the requested Midnight Sapphire reference package cannot be found
- **THEN** the matrix marks the official comparison BLOCKED and does not substitute an implementation screenshot as the approved reference

### Requirement: Capture reproducible browser evidence
The project SHALL capture screenshots and interaction evidence at named viewports for themes, pointer effects, scrolling, menus, tooltips, loading, and route transitions.

#### Scenario: Pointer effect validation
- **WHEN** Chromium moves the pointer left, center, right, and outside an interactive surface
- **THEN** evidence shows the effect changing position and returning to its baseline

### Requirement: Preserve regression gates
The refinement SHALL pass typecheck, build, Vitest, Playwright Chromium, and OpenSpec strict without changing Angular or backend source files.

#### Scenario: Quality gate execution
- **WHEN** the quality gate commands are run
- **THEN** results and remaining limitations are stored under `.ci-local-reports/etapa-20-premium-refinement/`
