# Spec Delta

## Purpose

This capability defines the measured visual and interaction contract for the Midnight Sapphire dashboard so that implementation changes remain faithful to the approved reference without changing financial behavior or real data flows.

## ADDED Requirements

### Requirement: Reference-aligned desktop composition
The authenticated dashboard SHALL preserve the reference hierarchy and fit the controlled desktop viewport without unintended clipping, horizontal overflow, or hidden required regions.

#### Scenario: Desktop fit
- **WHEN** Chromium renders the dashboard at the reference viewport with device scale factor 1
- **THEN** header, rail, expanded navigation, KPIs, charts, positions, and recent activity are simultaneously visible within the intended first view

### Requirement: Layered Midnight Sapphire materials
The dashboard SHALL use distinct theme-token-driven surfaces with layered midnight background lighting, translucent borders, controlled shadows, and visible separation between header, navigation, primary KPI, secondary KPIs, charts, tables, and activity.

#### Scenario: Dark and light material audit
- **WHEN** the user switches between dark and light themes
- **THEN** the same regions retain geometry and hierarchy while reflections, contrast, borders, chart colors, and surface lighting adapt without mixed-theme artifacts

### Requirement: Pointer and keyboard feedback
Interactive cards, table rows, navigation, chart controls, and theme controls SHALL expose bounded pointer or keyboard feedback without changing layout dimensions or blocking interaction.

#### Scenario: Reduced motion and focus
- **WHEN** a keyboard user focuses controls or the browser reports prefers-reduced-motion
- **THEN** focus remains visibly indicated and non-essential motion is reduced while content remains usable

### Requirement: Data-faithful visual states
Visual refinement SHALL preserve the existing API data contracts and SHALL represent unavailable or absent financial data explicitly instead of fabricating production values or trends.

#### Scenario: Unavailable market data
- **WHEN** a market indicator, historical series, logo, or movement is unavailable
- **THEN** the dashboard keeps the corresponding unavailable/empty state and does not replace it with invented values merely to match the reference image
