## Purpose

Provide a consistent, responsive investment workspace with accessible interactions and trustworthy financial information.

## ADDED Requirements

### Requirement: Reference-aligned workspace
The workspace SHALL provide a responsive navigation, header and dashboard visually aligned with the supplied Premium Wealth reference in dark mode, with a usable light theme.

#### Scenario: Open the investment workspace
- **WHEN** an authenticated user opens the dashboard
- **THEN** the application displays the sidebar, header, financial cards, charts and available investment information using the shared visual system

### Requirement: Existing permissions and data
The workspace SHALL use existing routes, permissions and API data without inventing financial information or exposing administrative navigation to non-administrators.

#### Scenario: User without administrative access
- **WHEN** a USER views navigation
- **THEN** administrative links are absent and existing route guards remain effective

#### Scenario: Information is unavailable
- **WHEN** financial data is unavailable or loading
- **THEN** the workspace shows an honest loading, empty or unavailable state rather than sample values

### Requirement: Accessible interaction
Controls SHALL remain usable by keyboard and touch and animations SHALL respect reduced-motion preferences.

#### Scenario: Reduced motion
- **WHEN** the user requests reduced motion
- **THEN** decorative motion and transitions are reduced

### Requirement: Preserve investment workflows
The visual redesign SHALL preserve existing investment, authentication, administration and theme workflows.

#### Scenario: Navigate to an existing workflow
- **WHEN** a user selects an available navigation item
- **THEN** its existing page and operations remain accessible
