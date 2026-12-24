# Spec Delta

## Purpose

Provide a single, persistent visual theme contract so every React route presents the same structure and accessible behavior in Midnight Sapphire and Pearl Sapphire.

## ADDED Requirements

### Requirement: Shared theme state
The React application SHALL expose one theme state for all routes, portals, dialogs, and shared components, persisted across reloads.

#### Scenario: Theme persists
- **WHEN** a user selects Pearl Sapphire and reloads the application
- **THEN** the root theme remains light and all mounted surfaces use the Pearl token set

### Requirement: Structural equivalence
Switching themes MUST preserve route, data, component geometry, spacing, dimensions, controls, and form state.

#### Scenario: Theme switch preserves layout
- **WHEN** a user switches theme on a dashboard or resource route
- **THEN** the same components remain in the same positions and only visual tokens/effects change

### Requirement: Complete semantic surfaces
Every React route SHALL consume shared semantic tokens for background, surfaces, borders, text, controls, charts, feedback, loading, and interactive states.

#### Scenario: Light route has no dark leakage
- **WHEN** a user opens an auth, dashboard, resource, modal, table, or tooltip surface in Pearl Sapphire
- **THEN** no dark-only surface or unreadable dark-on-dark control remains

### Requirement: Accessible transition
Theme changes SHALL use a circular reveal from the activating control when supported, with a synchronous reduced-motion/browser fallback.

#### Scenario: Reduced motion
- **WHEN** `prefers-reduced-motion: reduce` is active and the user toggles theme
- **THEN** the theme changes without animation while preserving focus, route, scroll, and state
