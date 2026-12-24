# Spec Delta

## Purpose

This capability makes the Midnight Sapphire dashboard visually faithful and behaviorally honest: controls update the rendered view or invoke supported actions, while unavailable data remains explicit and all effects stay accessible.

## ADDED Requirements

### Requirement: Dashboard controls execute supported actions
Visible dashboard controls SHALL update their associated state, query, route, or supported empty/error state instead of acting as decorative buttons.

#### Scenario: Period and position filters
- **WHEN** a user selects a period or position category
- **THEN** the selected state and visible records update using the existing data without inventing values

### Requirement: Allocation is a real hollow chart
The allocation visualization SHALL render as a hollow rosca with a centered value, real categories, aligned legend, and pointer feedback without blocking interaction.

#### Scenario: Allocation hover
- **WHEN** the pointer enters a real allocation segment or legend item
- **THEN** the corresponding category receives bounded visual emphasis and the center/legend remains readable

### Requirement: Evolution feedback reflects the series
The evolution chart SHALL expose a pointer-driven crosshair or tooltip whose date and value come from the displayed series, and SHALL keep its controls and empty state data-faithful.

#### Scenario: Chart pointer
- **WHEN** the user moves across the plotted series
- **THEN** the active point, tooltip, and marker update to the nearest displayed data point and disappear when the pointer leaves

### Requirement: Transparent themed materials remain accessible
Dashboard surfaces SHALL expose layered background depth through translucent surfaces, backdrop fallback, localized reflections, semantic borders, and WCAG-readable text in both themes without decorative layers intercepting input.

#### Scenario: Theme and reduced motion
- **WHEN** the user toggles theme or the browser requests reduced motion
- **THEN** geometry and controls remain usable, theme colors adapt coherently, and non-essential motion is reduced

### Requirement: Operational data remains authoritative
The operational dashboard SHALL preserve existing API requests, authentication, permissions, and financial values; visual/test fixtures SHALL remain isolated to deterministic visual routes.

#### Scenario: API-backed dashboard
- **WHEN** an authenticated user opens the operational dashboard
- **THEN** portfolio, evolution, allocation, income, market, and movement content comes from existing API responses or explicit loading/empty/error states
