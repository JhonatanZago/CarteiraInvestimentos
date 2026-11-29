# Tasks

## 1. Backend contract and authorization

- [x] 1.1 Add ADMIN-only method authorization to broker create, update, delete, and revalidation while keeping list/ID/CNPJ consultation authenticated; verify with controller/security tests for anonymous, USER, and ADMIN callers.
- [x] 1.2 Implement broker update preserving ID and normalized CNPJ, with not-found and validation behavior; verify with service and controller tests.
- [x] 1.3 Preserve financial deletion protection and verify position-linked and unlinked deletion paths with assertions.

## 2. Administrative and integration tests

- [x] 2.1 Add service tests for update, duplicate identity, invalid input, missing broker, and revalidation outcomes using mocked integrations.
- [x] 2.2 Add API/security tests for USER 403, anonymous 401, ADMIN success, consultation access, and ownership isolation.
- [x] 2.3 Run the existing Flyway/H2 validation tests and the PostgreSQL smoke test without real database access; record availability and failures.

## 3. Contracts, coverage and verification

- [x] 3.1 Document administrative endpoints, DTOs, permissions, errors, and deletion rules for the future Angular client.
- [x] 3.2 Run the full backend suite and JaCoCo, preserve XML/CSV/HTML/exec evidence, and verify Instructions, Branches, and Lines thresholds.
- [x] 3.3 Update the JaCoCo quality gate only after coverage is proven and run `jacocoTestCoverageVerification` plus the final validation command.

## 4. Angular administration

- [x] 4.1 Add an ADMIN guard and administrative routes for dashboard, users, and brokers.
- [x] 4.2 Add typed Angular service methods for existing user and broker contracts.
- [x] 4.3 Implement user administration UI with list, create, edit, status change, loading, empty and error states.
- [x] 4.4 Implement broker administration UI with create, edit, delete confirmation, revalidation, logos, and backend error feedback.
- [x] 4.5 Hide broker mutation actions from USER while preserving broker consultation and financial selectors.
- [x] 4.6 Add frontend guard, API-contract, and existing broker-page regression tests; run Angular build and test suite.
