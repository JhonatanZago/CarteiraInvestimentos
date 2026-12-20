# Spec Delta

## Purpose

Adicionar profundidade e feedback interativo ao shell, cards, tabelas, listas, gráficos e navegação React usando efeitos verificáveis e acessíveis.

## ADDED Requirements

### Requirement: Respond to pointer and focus interaction
Interactive surfaces SHALL update their local illumination, border, reflection, hover, or focus state from real pointer or keyboard input and SHALL return to a stable state when input leaves.

#### Scenario: Pointer crosses a financial card
- **WHEN** the pointer moves from the left to the center and right of a card and then leaves
- **THEN** the local effect follows those positions and returns without changing financial content

### Requirement: Use shared glass surfaces
Tables, menus, tooltips, and eligible panels SHALL use a shared glass surface with readable separators and a fallback when refraction is unsupported.

#### Scenario: Position table row hover
- **WHEN** a user hovers or focuses one row
- **THEN** only that row receives the selection feedback while table semantics and other rows remain intact

### Requirement: Keep charts API-driven
Evolution and allocation visualizations SHALL render only backend-provided values and SHALL expose interactive tooltip, marker, legend, or period feedback when data exists.

#### Scenario: No evolution data
- **WHEN** the API returns no evolution points or reports unavailability
- **THEN** the chart shows an explicit empty/unavailable state without fabricated points

### Requirement: Animate real loading and list states
Loading, reveal, list, route, and tab transitions SHALL be tied to actual state changes and SHALL not delay requests or remove records.

#### Scenario: Query becomes ready
- **WHEN** an API query changes from loading to success
- **THEN** the skeleton reveals the returned content without invented placeholder values
