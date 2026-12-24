# Proposal: Midnight Sapphire Controlled Refactoring

## Objective

Establish an evidence-first, incremental process for bringing the React frontend to visual and functional parity without changing backend contracts or the Angular source of truth.

## This stage

This change begins with **Etapa 22.1 — audit and baseline freeze only**. It records the actually served applications, immutable visual reference, React architecture, theme behavior, Angular/React functional parity, controls, and visual differences. No production interface or handler is modified in this stage.

## Constraints

- Preserve Spring Boot, database, REST, JWT/RBAC, financial rules, Angular, quality gates, and existing integrations.
- Do not invent operational data or endpoints.
- Advance to later stages only after explicit user authorization.

## Relationship

This change supersedes neither `unified-sapphire-design-system` nor `global-sapphire-ui-unification`; it audits their current result and prevents another uncontrolled refactor.
