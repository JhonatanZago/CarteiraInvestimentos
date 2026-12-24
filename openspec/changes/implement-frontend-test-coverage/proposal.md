# Proposal

## Why

The Angular frontend has a green suite but no executable coverage measurement or frontend quality gate. This change adds the missing evidence and protects high-risk authentication, authorization, financial workflows, and administrative behavior without changing production behavior.

## What Changes

- Add the compatible Vitest coverage provider and reproducible npm scripts.
- Capture a baseline report before adding tests and preserve it under `.ci-local-reports/etapa-10/`.
- Add behavior-focused unit and integration-style Angular tests using TestBed and HTTP test doubles.
- Cover authentication, guards, interceptors, services, dashboards, portfolios, positions, sales, administration, shared components, and boundary/error paths.
- Enforce independent global thresholds of 85% for statements, branches, functions, and lines.
- Generate HTML, text, JSON summary, and LCOV reports under `frontend/coverage/`.
- Document the methodology, exclusions, baseline, evolution, commands, and final evidence.

## Capabilities

### New Capabilities

- `frontend-test-coverage`: provides reproducible Angular test execution, coverage reporting, and a frontend quality gate for production TypeScript behavior.

### Modified Capabilities

- None. This change adds verification infrastructure and tests without changing runtime requirements.

## Impact

- Affects `frontend/package.json`, `frontend/package-lock.json`, Angular test configuration, frontend test files, coverage evidence, documentation, and the independent OpenSpec change artifacts.
- Does not change Java/Spring production code, backend tests, JaCoCo, database migrations, JWT/RBAC rules, layouts, or external integrations.
