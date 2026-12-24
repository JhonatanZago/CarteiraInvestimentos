# Design

## Context

The dashboard already has a shared Sapphire token layer, CSS materials, a visual fixture route, React Query API services, and a real browser regression suite. The baseline audit found missing handlers in dashboard JSX, conflicting style layers, and a visual route that can still trigger global refresh attempts.

## Goals / Non-Goals

**Goals:**

- Fix the smallest shared causes of non-functional controls and material mismatch.
- Keep operational queries/API contracts authoritative and isolate deterministic visual fixtures.
- Use existing CSS/SVG/effect primitives for glass, reflection, spotlight, waves, and reduced motion.
- Prove behavior through real Chromium clicks, pointer moves, focus, network, and screenshots.

**Non-Goals:**

- No backend, database, auth protocol, business-rule, Angular, or dependency migration.
- No fabricated market, portfolio, movement, logo, or historical data.
- No full rewrite of the shell or all resource-page content.

## Decisions

- Make `DashboardPage` own only dashboard-local UI state and use React Query invalidation/refetch for refresh; do not add new endpoints.
- Keep the CSS token source unified in the existing theme files and use scoped final overrides only where computed-style precedence requires them.
- Use CSS `::after`/mask or existing donut structure for the hollow center, with pointer events disabled on decoration.
- Treat visual-route data as test-only and prevent it from changing the operational API path.
- Use real browser evidence as signoff: a green build/test suite is necessary but not sufficient for visual acceptance.

## Risks / Trade-offs

- [API/session availability] Browser smoke tests may see auth refresh failures without a logged-in session → report them separately and validate the operational login path with the configured demo account where safe.
- [Real data variance] Production values cannot match a static reference → compare geometry/material independently from content.
- [CSS precedence] Existing layers are extensive → prefer one scoped override and verify computed winners before adding more rules.
