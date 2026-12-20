# Spec Delta

## Purpose

Definir a linguagem visual Midnight Sapphire para que o frontend React tenha profundidade, contraste, densidade e temas consistentes sem alterar os dados ou fluxos financeiros.

## ADDED Requirements

### Requirement: Use centralized Midnight Sapphire tokens
The client SHALL expose dark and light theme tokens for background, surfaces, borders, text, primary, accent, positive, negative, and warning states through the existing theme mechanism.

#### Scenario: Dark theme selected
- **WHEN** the user selects dark theme
- **THEN** the application uses the Midnight Sapphire dark tokens without changing route or API state

#### Scenario: Light theme selected
- **WHEN** the user selects light theme
- **THEN** the application uses the Sapphire Light tokens and preserves readable content and controls

### Requirement: Preserve financial readability
The visual system SHALL keep financial values tabular, distinguish positive and negative states, and maintain WCAG AA contrast for primary content and controls.

#### Scenario: Financial value rendered
- **WHEN** a monetary or percentage value is displayed
- **THEN** its alignment, sign, color, and contrast remain readable in both themes

### Requirement: Respect reduced motion and no-hover input
The visual system SHALL provide keyboard, touch, and reduced-motion fallbacks for decorative effects without removing required interaction feedback.

#### Scenario: Reduced motion enabled
- **WHEN** the browser reports `prefers-reduced-motion: reduce`
- **THEN** ambient, cursor, and route animations are reduced while focus and state changes remain visible
