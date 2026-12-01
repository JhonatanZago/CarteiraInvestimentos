# Spec Delta

## Purpose

Provides reliable, behavior-focused evidence that the Angular frontend remains covered across its security, financial, administrative, and shared UI boundaries while keeping production behavior unchanged.

## ADDED Requirements

### Requirement: Reproducible frontend coverage execution

The project SHALL provide non-watch commands that execute the complete frontend test suite and generate HTML, text, JSON summary, and LCOV coverage reports under `frontend/coverage/`.

#### Scenario: Coverage command succeeds

- **WHEN** the configured frontend coverage command is run in a clean dependency installation
- **THEN** all discovered tests execute without external network calls and the four requested report formats are written under `frontend/coverage/`

#### Scenario: Existing tests remain green

- **WHEN** the complete suite is run after coverage setup and test additions
- **THEN** the original 74 approved tests remain passing and no test is skipped, todo, or focused-only

### Requirement: Behavior coverage includes high-risk frontend boundaries

The test suite SHALL exercise observable success, error, boundary, loading, empty, and authorization behavior for authentication, guards, interceptors, HTTP services, dashboard, portfolios, positions, sales, administration, and shared UI utilities.

#### Scenario: Authentication and access behavior are verified

- **WHEN** authentication state, refresh, logout, HTTP 401/403, USER, ADMIN, or anonymous routing conditions are exercised
- **THEN** the suite asserts the resulting session state, request behavior, visible controls, or redirect without testing private implementation details

#### Scenario: Financial and administrative behavior is verified

- **WHEN** valid, invalid, boundary, empty, success, and backend-error inputs are supplied to portfolio, position, sales, broker, asset, or user-management flows
- **THEN** the suite asserts the user-visible result, request contract, state update, validation, or feedback message

### Requirement: Independent frontend quality gate

The frontend quality gate SHALL fail when any of statements, branches, functions, or lines is below 85%, and SHALL pass only when every metric independently meets the threshold.

#### Scenario: Quality gate passes at target

- **WHEN** the complete coverage command produces at least 85% for all four metrics
- **THEN** the command exits successfully

#### Scenario: Quality gate rejects an insufficient metric

- **WHEN** any one metric is below 85%
- **THEN** the coverage command exits with a non-zero status even if the other metrics meet the threshold

### Requirement: Coverage evidence and documentation are preserved

The project SHALL preserve the initial and final coverage results, test/build logs, quality-gate evidence, OpenSpec validation result, changed-file list, and a document explaining the Angular adaptation of AAA, FIRST, TDD, test doubles, boundaries, and behavior assertions.

#### Scenario: Evidence can be reviewed

- **WHEN** a reviewer opens `.ci-local-reports/etapa-10/` and `docs/testes/cobertura-frontend-angular.md`
- **THEN** the reviewer can identify the baseline, incremental changes, commands, reports, exclusions, final metrics, and remaining limitations without consulting backend JaCoCo artifacts
