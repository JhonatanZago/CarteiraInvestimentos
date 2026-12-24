# Design

## Context

The approved reference is the immutable visual source. The current React implementation already owns shared theme tokens, dashboard materials, reflective effects, waves, and a visual fixture route; the refinement must improve presentation without changing operational queries or contracts.

## Goals / Non-Goals

**Goals:**

- Measure the rendered implementation at a controlled viewport before editing.
- Correct the largest regional geometry/material differences with existing CSS, SVG, and React effects.
- Keep dark/light themes, pointer effects, focus behavior, reduced motion, and responsive layout coherent.
- Separate visual differences caused by unavailable data from actual design defects.

**Non-Goals:**

- No backend, database, auth, REST, financial, Angular, integration, or dependency changes.
- No replacement of real API data with reference-only production-looking values.
- No new product features or full application rewrite.

## Decisions

- Use the existing shared token layer and dashboard-scoped selectors; do not create a second theme system.
- Use `reference/dashboard.png`, `reference/layout.css`, and `ReferenceLayout.tsx` for geometry/material comparison, with `visual-qa/compare.mjs` as evidence rather than the sole approval criterion.
- Reuse existing SVG waves and portfolio reflection assets, adding CSS overlays only where computed-style inspection proves a precedence or depth gap.
- Keep pointer lighting variable-based and bounded; use opacity/transform transitions and preserve reduced-motion overrides.
- Keep the operational dashboard path API-backed; use only the existing controlled visual route for deterministic screenshots.

## Risks / Trade-offs

- [Data variance] Real account data cannot match the reference fixture exactly → score geometry/material separately from content and record legitimate differences.
- [CSS precedence] Existing layered styles can override tokens → inspect winning computed declarations and append the smallest scoped correction.
- [Responsive density] Matching desktop too literally can harm smaller viewports → run desktop, mobile, and reduced-motion checks after each regional pass.
