# Tasks

## 1. React foundation and contract inventory

- [x] 1.1 Create `frontend-react/` with Vite, TypeScript, scripts, and only the requested compatible dependencies; verify `npm install` and `npm run build` succeed without changing `frontend/`.
- [x] 1.2 Add the Angular-to-React equivalence matrix and copied first-marco DTO contracts from `frontend/src/app/core/api/api.models.ts`; verify every first-marco route and API entry is mapped.
- [x] 1.3 Add centralized Premium Wealth tokens, light/dark theme primitives, responsive shell, focus styles, reduced-motion handling, and shared loading/empty/error components; verify both themes render in a browser smoke test.

## 2. Session and authentication

- [ ] 2.1 Implement the in-memory auth session and API client with `credentials: include`, Bearer injection, one refresh retry after `401`, and session clearing on refresh failure; verify unit tests cover login, refresh, logout, and rejected refresh.
- [ ] 2.2 Implement public routes and real login/cadastro screens with Angular-equivalent validation and server errors; verify Vitest covers invalid submissions and successful navigation.
- [ ] 2.3 Implement authenticated and ADMIN route guards without requesting protected data before authorization; verify USER, ADMIN, and anonymous Playwright flows in Chromium.

## 3. Dashboard first milestone

- [ ] 3.1 Implement portfolio selection and dashboard queries for the existing dashboard, market indicators, evolution, income, and currency endpoints; verify requests use `/api/v1` and no production mock data exists.
- [ ] 3.2 Build the compact Premium Wealth shell with four KPIs, mini-charts, evolution, allocation, positions, and recent activity surfaces; verify populated, empty, loading, and error states against real API responses.
- [ ] 3.3 Add interactive period selection, sortable positions, accessible chart tooltips/crosshair, cursor spotlight, restrained glass table surface, and reduced-motion behavior; verify keyboard and touch interaction in Chromium.
- [ ] 3.4 Capture desktop/mobile screenshots and document visual/functional evidence against the local Premium Wealth references; verify the React app opens through the validation backend and stop for user approval.

## 4. First-milestone integration checks

- [ ] 4.1 Run React Vitest coverage for the first milestone and record statements, branches, functions, and lines; verify no threshold is lowered and Angular/backend tests remain untouched.
- [ ] 4.2 Run Playwright Chromium against a disposable validation environment and verify login, cadastro, protected redirect, dashboard load, retry, theme toggle, and logout.
- [ ] 4.3 Validate the OpenSpec change and record the final task/status output before requesting visual and functional approval.

## 5. Full presentation parity

- [x] 5.1 Add React routes and real API adapters for portfolios, positions, assets, history, sales, brokers, and ADMIN users; verify route coverage against Angular `app.routes.ts`.
- [ ] 5.2 Implement equivalent create/edit/delete forms and operation flows for every Angular page; verify each with real backend integration.
- [ ] 5.3 Add route/component tests, interactive-element inventory, responsive captures, and Playwright flows for anonymous, USER, and ADMIN roles.
- [ ] 5.4 Generate backend integrity manifest before/after, sanitized reports, and execute strict OpenSpec, frontend/backend tests, coverage, and visual gates.

## Workflow follow-up

## 6. Theme refinement

- [x] 6.1 Centralize semantic light/dark tokens and adapt shared shell surfaces, charts, glass, hover, and reflection styles without changing routes or contracts.
- [x] 6.2 Implement persisted theme state with circular View Transition reveal, click-origin radius, keyboard activation, reduced-motion fallback, and guarded repeated clicks.
- [x] 6.3 Validate theme persistence and interaction in Chromium at desktop size; preserve screenshots and video evidence under `.ci-local-reports/etapa-19-themes/`.
- [ ] 6.4 Extend visual regression coverage to every migrated page and meet the existing frontend coverage gate.
- [x] 6.5 Correct light-theme reflective card/select overrides and move circular reveal timing to the `::view-transition-new(root)` CSS pseudo-element; validate computed 850ms animation in Chromium with intermediate evidence.

- After approval, create or extend a separate implementation change for the remaining portfolios, assets, positions, purchases, sales, history, income, brokers, administration, users, full test migration, and final serving/proxy replacement.
- Do not delete or replace the Angular frontend until explicit approval is received.
