# Midnight Sapphire React

React presentation migration for CarteiraInvestimento. The existing Angular app remains available as rollback and is not replaced by this change.

## Run

```powershell
cd frontend-react
npm install
npm run dev
```

The React preview runs on `http://localhost:5174`; API requests use `/api/v1` and the Vite proxy. Production data comes from the existing Spring Boot contracts. The visual reference route is development-only: `/visual-reference`.

## Components and effects

The shell and dashboard port the verified interaction patterns requested from React Bits: bento spotlight, glass panel treatment, reflective primary KPI, animated list reveal, and spring-like Card Nav behavior. They are local TypeScript adaptations because the repository does not contain a React Bits package. Camera-based reflective input is intentionally not used.

Transitions follow the timing/reduced-motion guidance inspected from transitions.dev. Taste Skill was requested but is not installed in this environment, so no Taste-specific claim is made.

## Scope status

Implemented route adapters: `/visao-geral`, `/dashboard`, `/carteiras`, `/carteiras/:carteiraId/posicoes`, `/acoes`, `/historico/:acaoId`, `/vendas`, `/corretoras`, and `/admin/*`, plus login/cadastro. Create/edit/delete operation parity, full test coverage, and final serving replacement remain pending and are reported as blocked until verified.
