# Spec Delta

## Purpose

Oferecer uma casca React responsiva e acessível para a carteira de investimentos, mantendo navegação, temas e estados de interface consistentes com o comportamento existente.

## ADDED Requirements

### Requirement: Preserve client routes
O cliente React SHALL expose the existing public and authenticated routes needed by the application without changing their URLs or fallback behavior.

#### Scenario: Public route access
- **WHEN** an anonymous user opens `/login` or `/cadastro`
- **THEN** the corresponding public screen is rendered without loading protected portfolio data

#### Scenario: Protected route fallback
- **WHEN** an anonymous user opens an authenticated route
- **THEN** the client redirects to `/login` and preserves the intended return URL

### Requirement: Render honest UI states
The client SHALL expose loading, empty, success, and error states for API-backed screens and SHALL NOT render fictitious investment values when the API is unavailable.

#### Scenario: Dashboard request fails
- **WHEN** a dashboard request fails
- **THEN** the screen shows an actionable error state and no fabricated financial values

### Requirement: Support accessible themes and motion preferences
The client SHALL provide light and dark themes, keyboard-navigable controls, readable focus states, and reduced motion when `prefers-reduced-motion` is enabled.

#### Scenario: Reduced motion preference
- **WHEN** the browser reports `prefers-reduced-motion: reduce`
- **THEN** decorative and value transitions are reduced or disabled without removing required feedback
