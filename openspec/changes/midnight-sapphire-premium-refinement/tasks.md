# Tasks

## 1. Audit and reference gate

- [x] 1.1 Confirm the requested Midnight Sapphire reference files and record missing artifacts as BLOCKED in the QA report; verify the report does not use an implementation screenshot as the official reference.
- [x] 1.2 Capture the current React dashboard in Chromium at the available reference viewport and create a PASS/PARTIAL/FAIL/BLOCKED difference matrix by component.

## 2. Midnight Sapphire system

- [x] 2.1 Replace existing theme token values with the specified Midnight Sapphire dark/light tokens through the existing theme provider; verify both themes and WCAG AA contrast checks.
- [x] 2.2 Refine background layers, surfaces, typography, tabular numerals, spacing, borders and shadows without changing layout/navigation contracts; verify screenshots at desktop and mobile.
- [x] 2.3 Add reduced-motion and no-hover fallbacks to the shared theme/effect layer; verify keyboard focus and touch interaction.

## 3. Interactive effects

- [ ] 3.1 Inspect React Bits sources/APIs/licenses for Magic Bento, Animated List, Glass Surface, Reflective Card and Card Nav; record exact compatibility or BLOCKED status before integration.
- [x] 3.2 Add shared cursor spotlight/border glow and reflective-card behavior using CSS variables and bounded transforms; verify left/center/right cursor movement changes computed style and returns on leave.
- [x] 3.3 Apply one glass surface per table/menu/tooltip/modal with readable row hover and browser fallback; verify semantic table structure and no per-cell filters.
- [ ] 3.4 Refine Card Nav/sidebar behavior, list reveals, route transitions, tabs and microinteractions while preserving USER/ADMIN visibility; verify keyboard, Escape, touch and reduced-motion flows.

## 4. Data visualization states

- [ ] 4.1 Refine the evolution chart with sapphire gradient, cursor crosshair/marker, interactive Glass tooltip, period transition and expansion without changing API data; verify empty/unavailable states contain no invented points.
- [ ] 4.2 Refine allocation donut animation, segment hover, interactive legend and wallet transition using only returned categories/values; verify the displayed totals reconcile to the response.
- [ ] 4.3 Refine skeleton/reveal/error/retry states for real queries without artificial delays or fake values; verify loading is tied to query state.

## 5. Visual regression and quality gates

- [x] 5.1 Add Playwright Chromium tests that move the mouse left/center/right/out, scroll lists, open menus, switch themes and inspect tooltips; verify actual visual/CSS state changes.
- [ ] 5.2 Capture before/after evidence, two themes, desktop/mobile and interaction frames in `.ci-local-reports/etapa-20-premium-refinement/`; verify filenames and viewport metadata.
- [ ] 5.3 Run typecheck, build, Vitest coverage, Playwright Chromium and `openspec validate --strict`; verify Angular/backend files are unchanged by the change.
- [x] 5.4 Document remaining BLOCKED/PARTIAL differences and stop without claiming official visual approval until the Midnight Sapphire reference package is supplied.

## Workflow follow-up

- Supply the missing official reference package and rerun only the failed visual gates.
