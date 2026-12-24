# Proposal

## Why

The current React dashboard has a stronger visual foundation, but several controls still only suggest interaction, the allocation chart is not reliably rendered as a hollow rosca, and surface opacity/lighting diverge from the approved Midnight Sapphire reference. This change repairs those user-visible defects while preserving real API data and existing application boundaries.

## What Changes

- Capture a real-browser visual and functional baseline at 1648×928/DPR1.
- Repair dashboard control state and actions: refresh, periods, position filters, chart expansion, search shortcut, profile/logout, theme, and recent-activity navigation where supported.
- Refine transparent glass materials, reflective portfolio lighting, shared waves, and dark/light consistency.
- Repair allocation rosca, evolution crosshair/tooltip, cursor lighting, table hover, and accessible focus states.
- Validate real routes/API behavior, screenshots, traces, coverage, build, Playwright, and restart state.

## Capabilities

### New Capabilities

- `dashboard-visual-functional-interaction`: defines observable dashboard control, chart, material, and data-faithful interaction behavior.

### Modified Capabilities

None.

## Impact

React components, shared styles, frontend tests, visual evidence, and OpenSpec artifacts only. No Java, database, migration, REST contract, JWT/RBAC, Angular, integration, or JaCoCo changes.
