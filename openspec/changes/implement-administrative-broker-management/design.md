# Design

## Context

The broker controller already exposes consultation and mutation routes, while the registration service already validates CNPJ, company data, address data, uniqueness, and position references. The change adds authorization and update behavior without changing the schema, financial rules, or public consultation contract.

## Goals / Non-Goals

**Goals:**

- Make the backend enforce ADMIN-only broker mutations.
- Reuse existing DTOs, repository, service, exception handler, JWT and method security.
- Preserve safe deletion and authenticated consultation.
- Provide stable HTTP contracts and focused tests for the future Angular panel.

**Non-Goals:**

- No frontend changes outside the administration boundary.
- No migration, logical deletion, new external provider, or change to investment ownership.
- No administrative access to another user's portfolio.

## Decisions

- Use `@PreAuthorize("hasRole('ADMIN')")` on create, update, delete, and revalidation methods. This keeps authorization in the backend and leaves the existing authentication filter/RBAC model intact.
- Use the explicit `CorretoraUpdateRequest` for the editable administrative allowlist; CNPJ and validation identity remain immutable.
- Keep broker list, ID, and CNPJ queries authenticated but not ADMIN-only, because USER needs available-broker consultation.
- Reuse `AtivoCarteiraRepository.existsByCorretoraId` to prevent destructive deletion. Purchases and sales already materialize positions/movements and no schema change is introduced.
- Cover controller authorization through Spring security tests and service behavior through unit tests; external company/address calls remain mocked.

## Risks / Trade-offs

- [Risk] Reusing the create DTO makes CNPJ present in update requests → service rejects attempts to change the broker identity and preserves the normalized stored CNPJ.
- [Risk] Existing deployments may have method-security test fixtures that assume open mutation routes → update security tests and preserve consultation tests explicitly.
- [Risk] PostgreSQL availability varies by environment → run the existing isolated Flyway/H2 tests and record PostgreSQL availability separately.

## Migration Plan

No database migration is required. Deploy the backend code and validate existing schema with the current Flyway validation profile. Rollback is a code rollback because stored data and tables are unchanged.

## Angular integration

Use the existing standalone-component router and `AuthService.user().perfil` as the UI permission signal, with the backend remaining authoritative. `AdminApiService` calls only the existing `/api/v1/admin/usuarios` and `/api/v1/corretoras` endpoints. The general broker page remains available for consultation, but mutation controls are rendered only for ADMIN.
