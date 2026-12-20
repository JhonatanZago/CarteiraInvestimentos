# Workspace rules

- Preserve the Spring Boot backend, database, financial rules, JWT, RBAC, REST contracts, Angular original, integrations, and existing behavior.
- Before visual React work, read `.agents/skills/midnight-sapphire-design/SKILL.md` and the relevant references.
- Treat `reference/dashboard.png` as immutable; do not arbitrarily redesign the approved composition or use it as a background.
- Inspect the real browser render, compare it with the reference, correct material differences, and run focused tests plus applicable quality gates before concluding.
- Do not present fictional production data as real. Do not run Git, commit, push, deploy, or alter backend files for a frontend issue.
- Use one Taste direction skill at a time. Keep reduced-motion, keyboard access, responsive behavior, and WCAG AA contrast in scope.

## Review roles

- `FRONTEND_IMPLEMENTER`: changes React/TypeScript presentation using the approved tokens and preserves contracts and behavior.
- `VISUAL_QA_REVIEWER`: independently opens the rendered app, audits computed styles/console/network, compares screenshots and interaction evidence, and may mark a result blocked or failed when visual differences remain.

When subagents are unavailable, run these roles in separate sessions or passes with independent evidence; the reviewer must not rely only on the implementer's report.
