# Design

## Context

The frontend uses Angular 22's `@angular/build:unit-test` builder with Vitest 4.1.12, Angular TestBed, jsdom, and 19 existing spec files. The current suite has 74 passing tests, but no installed coverage provider or coverage thresholds. See `proposal.md` and the frontend coverage spec for the acceptance contract.

## Goals / Non-Goals

**Goals:**

- Use the existing Vitest executor and Angular TestBed rather than introduce a second runner.
- Add only the development coverage dependency required by the executor.
- Measure all relevant production TypeScript, including currently untested security and feature boundaries.
- Add focused tests in incremental risk-based batches and keep original behavior intact.
- Enforce independent 85% thresholds and produce reviewable evidence.

**Non-Goals:**

- No production code, backend code, layout, financial rule, API contract, migration, or deployment changes.
- No end-to-end browser suite or real external HTTP calls in unit/integration-style tests.
- No arbitrary coverage exclusions, skipped tests, or implementation-only assertions.

## Decisions

- **Vitest plus V8 coverage:** keep the configured Angular/Vitest runner and add `@vitest/coverage-v8` at the existing Vitest version. This is smaller and less disruptive than migrating to Karma or maintaining two runners.
- **Angular TestBed and HTTP test doubles:** use TestBed for components/services and `HttpTestingController` for HTTP contracts. This adapts the Aula 15 unit/integration split to Angular without real network or database dependencies.
- **Behavior-first batches:** prioritize authentication/RBAC, HTTP services, financial workflows, administration, and shared components. Each batch follows Arrange–Act–Assert, uses deterministic dummies/stubs/spies, and runs targeted tests, the full suite, and coverage before the next batch.
- **Threshold enforcement in the coverage command:** configure all four independent thresholds in the Vitest coverage options used by the frontend scripts. The normal test command remains focused on test execution; CI uses the non-watch coverage command.
- **Coverage scope:** include production `src/**/*.ts` and exclude only tests, declarations, generated output, and type-only files that cannot execute. Any exclusion is documented with its reason.

## Risks / Trade-offs

- [Risk] Existing inline, large feature components may be expensive to cover deeply. → Mitigation: assert public DOM/state behavior and request contracts, and prioritize branches that represent user-visible/security behavior.
- [Risk] Coverage tooling can fail under restricted network/cache conditions. → Mitigation: install the pinned provider once, preserve npm lockfile changes, and record the exact failure in evidence if infrastructure blocks execution.
- [Risk] High percentages can be achieved with weak tests. → Mitigation: require relevant assertions, boundary/error cases, no skipped tests, and document the Aula 15 limitation that coverage is not proof of correctness.

## Migration Plan

1. Run and preserve the 74-test baseline.
2. Install the pinned development coverage provider and update the lockfile.
3. Configure scripts, coverage scope, reports, and thresholds.
4. Add tests in risk-based batches, measuring after each batch.
5. Run full tests, coverage gate, Angular build, and strict OpenSpec validation.
6. Roll back only the frontend test/config/docs artifacts if the change is rejected; production behavior has no migration step.
