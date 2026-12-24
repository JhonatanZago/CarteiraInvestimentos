# Tasks

## Diagnosis
- [x] Inventory theme providers, root attributes, local state, selectors, inline styles, routes, portals, charts, and current visual evidence.
- [x] Save diagnosis, route inventory, and baseline evidence under `.ci-local-reports/etapa-21.2/`.

## Theme foundation
- [x] Add the single ThemeProvider with persisted state and root `data-theme`.
- [x] Consolidate Midnight/Pearl semantic tokens and circular transition fallback.

## Shared components and pages
- [x] Apply shared tokens to AppShell, auth pages, resource pages, states, tables, forms, charts, and existing effect components.
- [x] Verify all existing React routes use the same shell and no feature behavior or API contract changes.

## Tests
- [x] Add focused theme/provider tests and run TypeScript, build, and Vitest.
- [x] Run Playwright route/theme smoke checks, responsive checks, interaction checks, and persistence checks.

## Validation
- [x] Inspect screenshots and computed styles against the immutable reference and Pearl geometry study.
- [x] Run `openspec validate unified-sapphire-design-system --type change --strict` and record limitations/evidence.

## Known gate

The existing frontend coverage report is 27.7% statements / 51.92% branches / 40% functions / 27.7% lines. Reaching 86% requires broader page/component test coverage outside this visual-token change; the coverage configuration was not altered.
