# Global Sapphire UI

## ADDED Requirements

### Requirement: Shared authenticated shell
All authenticated React routes MUST render inside the same AppShell with the shared header, rail, navigation surface, ambient background, and routed content region.

#### Scenario: Navigate between authenticated routes
- **WHEN** a user navigates between supported authenticated routes
- **THEN** the shell remains structurally stable and only the routed content and active navigation state change

### Requirement: Theme geometry equivalence
Dark and light themes MUST use the same component tree and geometry; theme changes may change semantic color, gradient, shadow, reflection, and luminance tokens only.

#### Scenario: Toggle theme on a rendered route
- **WHEN** the user toggles the theme
- **THEN** route, scroll, data, controls, dimensions, and interaction state are preserved while the root theme tokens update

### Requirement: Shared Sapphire page primitives
Resource and administrative pages MUST consume shared Sapphire page and glass-table primitives rather than dashboard-only styling or unstyled HTML wrappers.

#### Scenario: Render a resource route
- **WHEN** a supported resource page loads real API data or an error/empty state
- **THEN** its header, surface, table, state, and actions use the shared Sapphire tokens and remain accessible

### Requirement: Real integrations remain intact
The change MUST preserve existing API endpoints, authentication, RBAC, financial calculations, and data rendering.

#### Scenario: Run the React verification suite
- **WHEN** build, unit, and browser checks execute
- **THEN** no backend or contract files are changed and real integration failures are reported rather than mocked away
