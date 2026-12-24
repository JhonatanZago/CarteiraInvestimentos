# Proposal

## Why

The React application has a strong Midnight Sapphire dashboard but theme state and CSS tokens are duplicated, so light mode mixes dark surfaces, controls, and page-specific styles. A single semantic theme contract is needed now to make every React route coherent in Midnight Sapphire and Pearl Sapphire without changing behavior or backend contracts.

## What Changes

- Centralize theme state, persistence, root `data-theme`, and circular transition behavior.
- Define shared dark/light semantic tokens for shell, glass surfaces, controls, charts, tables, feedback, and effects.
- Apply the shared visual system to authenticated pages, auth pages, resource pages, overlays, and existing effect components.
- Preserve dashboard geometry, real API data, route behavior, accessibility, responsive behavior, and reduced-motion support.
- Add route/theme visual validation artifacts and strict OpenSpec evidence.

## Capabilities

### New Capabilities
- `unified-sapphire-theme`: Consistent, persistent Midnight Sapphire and Pearl Sapphire presentation across all React routes.

### Modified Capabilities
- None.

## Impact

React presentation files, theme context, CSS token layers, existing visual QA scripts, tests, and OpenSpec artifacts. Spring Boot, database, Angular, REST contracts, authentication rules, and integrations are unchanged.
