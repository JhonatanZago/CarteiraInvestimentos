# Design

## Context

See proposal.md. The current React app has local theme state in `AppShell`, root theme writes in an effect, and several overlapping CSS token layers with hardcoded dark values. The approved dashboard composition and existing effect components are the structural baseline.

## Goals / Non-Goals

**Goals:**

- One ThemeProvider owns theme state and persistence.
- Root `data-theme` and semantic tokens drive every React surface.
- Light mode is a full Pearl Sapphire equivalent with unchanged geometry.
- Auth pages and authenticated pages share the same theme contract.
- Existing pointer lighting, reflective cards, animated lists, circular transitions, keyboard focus, and reduced motion remain available.

**Non-Goals:**

- No backend, data, REST, auth, RBAC, Angular, or dependency changes.
- No dashboard reconstruction, fake data, or new product features.
- No deletion of existing route functionality.

## Decisions

- Use a React `ThemeProvider` above routing and authentication. This removes independent shell theme state while keeping the DOM root authoritative for CSS and portals.
- Add one semantic token layer and a focused shared override stylesheet. Existing component markup and geometry remain intact; hardcoded colors are replaced or overridden by role, not by global inversion or indiscriminate `!important`.
- Keep the existing `transitionTheme` API, but make it consume provider state and calculate the farthest-corner radius. The reduced-motion fallback applies the state synchronously.
- Use the approved dark reference for geometry and the Pearl Sapphire design study only to calibrate light surfaces, border contrast, reflection, and chart treatment.
- Validate with existing Vitest/build gates plus Playwright screenshots, computed token checks, route smoke checks, and theme persistence checks.

## Risks / Trade-offs

- [Risk] Legacy component selectors may outrank the new token layer → Mitigation: consolidate selectors by surface and use narrowly scoped theme selectors before considering targeted specificity increases.
- [Risk] Some authenticated routes require a real session → Mitigation: use the existing visual fixture only for visual comparison and document real-session checks separately; do not introduce production mocks.
- [Risk] View Transition API is unavailable in some browsers → Mitigation: retain the immediate state-update fallback and reduced-motion branch.

## Migration Plan

1. Add provider and semantic tokens.
2. Convert AppShell and auth surfaces to provider/theme tokens.
3. Apply shared route/component overrides and add focused tests.
4. Run build, Vitest, Playwright visual checks, and OpenSpec strict.
5. Roll back by removing the provider import and unified stylesheet if a regression is found; no data migration is involved.
