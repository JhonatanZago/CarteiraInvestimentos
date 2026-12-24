# Design: Global Sapphire UI Unification

## Current cause

`AppShell` is shared by authenticated routes, but dashboard-specific classes provide most of the Sapphire finish. `ResourcePages` has local `Page` and `Table` wrappers, so those routes do not consume the same page/table primitives. The rail also has a hard-coded active item. Legacy CSS contains dark fallbacks, while the ThemeProvider applies the authoritative `data-theme` and semantic variables at the root.

## Approach

1. Keep `ThemeProvider` as the only theme state owner and preserve its root `data-theme` persistence and circular transition.
2. Add small shared Sapphire wrappers for page headers and glass tables, backed by existing surface/effect primitives.
3. Make resource pages delegate to those wrappers without changing their queries, mutations, endpoint calls, or data shapes.
4. Make rail active styling derive from the router state instead of route-specific hardcoding.
5. Validate computed styles, bounding boxes, theme persistence, interactions, build, tests, and visual comparison at the immutable reference viewport.

## Structural invariants

- One authenticated `AppShell` remains mounted around routed content.
- Dark/light use the same component tree, dimensions, typography, spacing, effects, and interactions.
- Theme changes use semantic tokens only; no page is conditionally rebuilt for a theme.
- Decorative layers remain pointer-events-free and real API data remains the source of displayed values.

## Verification evidence

Evidence is written under `.ci-local-reports/etapa-21.4/`, including route inventory, diagnosis, geometry comparison, screenshots, test/build output, and known limitations.
