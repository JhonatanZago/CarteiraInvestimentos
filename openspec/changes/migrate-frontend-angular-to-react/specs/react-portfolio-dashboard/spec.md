# Spec Delta

## Purpose

Exibir no React um dashboard de carteira conectado aos dados reais, preservando os indicadores financeiros, a seleção de carteira e os estados operacionais existentes.

## ADDED Requirements

### Requirement: Load a selected portfolio from the API
The dashboard SHALL load the selected portfolio and its indicators through the existing backend contracts, preserving the backend-provided financial values and quotation freshness.

#### Scenario: Portfolio with positions
- **WHEN** an authenticated user selects a portfolio with quoted positions
- **THEN** the dashboard shows invested value, current value, result, profitability, allocation, positions, and the latest update from the API

#### Scenario: Portfolio without positions
- **WHEN** the selected portfolio has no positions
- **THEN** the dashboard shows an explicit empty state and does not invent holdings or indicators

### Requirement: Provide interactive dashboard presentation
The dashboard SHALL provide period selection, chart tooltips/crosshair where data supports them, sortable position presentation, and accessible hover/focus feedback without changing the underlying values.

#### Scenario: User inspects chart data
- **WHEN** the user focuses or hovers a supported chart point
- **THEN** the corresponding period and value are exposed in an accessible tooltip

### Requirement: Keep dashboard failures recoverable
The dashboard SHALL allow a failed primary load to be retried and SHALL preserve the selected portfolio context while the request is pending or failed.

#### Scenario: Retry after transient failure
- **WHEN** the initial dashboard request fails and the user selects retry
- **THEN** the client requests the same portfolio again and replaces the error state with the response state
