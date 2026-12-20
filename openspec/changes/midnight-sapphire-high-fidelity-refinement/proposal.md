# Proposal

## Why

The React dashboard now has the Midnight Sapphire palette and materials, but its rendered geometry, lighting, and interaction states still differ materially from the approved dashboard reference. This refinement is needed to close those visual gaps with measured browser evidence while preserving all operational behavior.

## What Changes

- Establish a viewport-normalized visual baseline and regional difference map.
- Refine shared Midnight Sapphire geometry, background waves, surfaces, typography, borders, shadows, and theme variants.
- Refine dashboard regions: header, navigation, KPI cards, reflective portfolio card, charts, allocation, positions, and recent activity.
- Verify real hover, focus, reduced-motion, theme, navigation, and responsive behavior in Chromium.
- Produce before/after screenshots, regional diffs, geometry evidence, and quality-gate results.

## Capabilities

### New Capabilities

- `dashboard-high-fidelity-visuals`: defines observable high-fidelity rendering and interaction behavior for the authenticated React dashboard.

### Modified Capabilities

None.

## Impact

React presentation files, shared dashboard CSS/effects, visual QA evidence, and OpenSpec artifacts only. Spring Boot, database, REST contracts, authentication, Angular, integrations, and financial behavior remain unchanged.
