# Tasks

## 1. Baseline and coverage infrastructure

- [x] 1.1 Preserve the current 74-test baseline, test log, dependency/config snapshot, and exact coverage-provider failure under `.ci-local-reports/etapa-10/`.
- [x] 1.2 Install the pinned Vitest V8 coverage provider as a development dependency and verify `package-lock.json` remains consistent without changing production dependencies.
- [ ] 1.3 Add non-watch `test:coverage` and `test:ci` scripts, configure HTML/text/JSON/LCOV output and independent 85% thresholds, and verify the gate fails when one metric is below target.

## 2. Authentication and access

- [ ] 2.1 Add AAA tests for AuthService login, registration, session restore, refresh, logout, missing/expired token, HTTP errors, and session cleanup; verify targeted and full suites.
- [ ] 2.2 Add behavior tests for auth guards, auth interceptor, API error interceptor, USER/ADMIN redirects, and 401/403 handling; verify request headers and observable redirects.
- [ ] 2.3 Add tests for authentication pages and admin visibility behavior; verify DOM assertions, validation boundaries, and no regression in the original suite.

## 3. HTTP services and shared foundations

- [ ] 3.1 Expand HttpTestingController coverage for API services, admin services, query parameters, bodies, empty responses, error responses, and incomplete payloads.
- [ ] 3.2 Cover theme, portfolio context, notification, money/logo utilities, shared feedback, pagination, filters, and fallback/error image behavior with boundary cases.
- [ ] 3.3 Run the full suite and coverage after this batch and record metric evolution in the documentation and evidence directory.

## 4. Financial features

- [ ] 4.1 Cover dashboard loading, empty/error states, positive/negative/zero results, filters, formatting, classes, and ticker fallback behavior.
- [ ] 4.2 Cover portfolio creation, editing, selection, deletion confirmation, validation, loading, empty state, and error behavior.
- [ ] 4.3 Cover asset/position selection and purchase flows, repeated purchases, valid/invalid quantity and price boundaries, request contracts, and state refresh.
- [ ] 4.4 Cover sales flows for partial/total, profit/loss/zero, invalid/over-quantity, history, colors, loading, empty, and errors.
- [ ] 4.5 Run the full suite and coverage after this batch and record the measured evolution.

## 5. Administration and final quality

- [ ] 5.1 Cover broker listing, create/update/delete/revalidation, linked/unlinked errors, logos, and USER versus ADMIN visible behavior.
- [ ] 5.2 Expand user administration tests for create/edit/status/password confirmation, last-admin protection, loading, success feedback, and errors.
- [ ] 5.3 Cover remaining layouts, routes, admin pages, and uncovered production TypeScript without adding arbitrary exclusions.
- [ ] 5.4 Run full tests, final coverage gate, Angular build, and strict OpenSpec validation; verify all four metrics meet 85% independently.
- [ ] 5.5 Write `docs/testes/cobertura-frontend-angular.md`, update the requested project documentation, and preserve final reports, logs, gate evidence, OpenSpec result, and changed-file list.
