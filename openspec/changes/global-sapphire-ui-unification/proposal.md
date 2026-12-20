# Proposal: Global Sapphire UI Unification

## Why

The React dashboard already contains the strongest Midnight Sapphire visual foundation, while resource and administrative routes still use a lighter local wrapper. Theme state is centralized, but route-level wrappers and legacy hard-coded colors make the shell and finishing inconsistent.

This change consolidates the authenticated React presentation around the existing AppShell and semantic theme tokens without changing application contracts, financial behavior, backend code, or the Angular application.

## Scope

- Diagnose and document the route/layout duplication and remaining visual drift.
- Reuse the existing Sapphire surface, page, table, chart, and motion primitives across resource pages.
- Keep dark and light themes on the same React tree and geometry; vary only visual tokens and luminance.
- Correct route-active navigation behavior and preserve the current real API integrations.
- Add browser evidence for theme geometry, shell consistency, interaction, build, and tests.

## Relationship to previous work

This change follows `unified-sapphire-design-system`. It completes the global route-level consolidation and visual QA pass instead of introducing a competing theme or shell architecture.

## Non-goals

No backend, database, migration, REST contract, JWT/RBAC rule, Angular source, financial calculation, or deployment change.
