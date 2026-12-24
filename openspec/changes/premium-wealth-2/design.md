# Design

## Context

The Angular application already provides guarded routes, dashboard requests, reusable components and themed styles. The supplied image is the visual target; its mock values and unsupported destinations are not production data.

## Goals / Non-Goals

**Goals:** Align the shell and dashboard with the reference, extend the same tokens to existing pages, retain keyboard and responsive behavior and validate in a real browser.

**Non-Goals:** Backend, financial calculations, API contracts, authentication, RBAC, dependencies, migrations and the separate multicurrency change.

## Decisions

- Reuse existing Angular pages, services, SVG charts and logo components rather than replace financial behavior or introduce a UI library.
- Use shared CSS custom properties for dark and light themes; keep existing data and independently loaded dashboard requests.
- Render unsupported metrics as unavailable and omit unavailable operations instead of substituting fabricated values.
- Use browser screenshots with test-only intercepted API responses for repeatable visual comparison.

## Risks / Trade-offs

- [Reference includes unsupported data and destinations] → show only available data and routes with explicit empty states.
- [Visual changes may affect behavior or accessibility] → test navigation, roles, responsive layout, theme and existing frontend coverage.
