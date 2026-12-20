# Functional parity matrix

| Angular route | React route | Endpoint source | Status |
|---|---|---|---|
| `/login` | `/login` | `/auth/login`, `/auth/refresh` | IMPLEMENTED |
| `/cadastro` | `/cadastro` | `/auth/cadastro` | IMPLEMENTED |
| `/visao-geral`, `/dashboard` | same | dashboard/insights services | IMPLEMENTED |
| `/carteiras` | `/carteiras` | `/carteiras` | IMPLEMENTED list/create |
| `/carteiras/:id/posicoes` | same | `/carteiras/:id/posicoes` | IMPLEMENTED read |
| `/acoes` | `/acoes` | `/acoes` | IMPLEMENTED read/refresh |
| `/historico/:acaoId` | same | `/acoes/:id/historico` | IMPLEMENTED read |
| `/vendas` | `/vendas` | `/carteiras/:id/vendas` | IMPLEMENTED read |
| `/corretoras` | `/corretoras` | `/corretoras` | IMPLEMENTED read |
| `/admin`, `/admin/usuarios`, `/admin/corretoras` | `/admin/*` | `/admin/usuarios` | PARTIAL: consolidated admin view |

The matrix deliberately does not mark read-only route presence as full behavioral PASS. Mutation forms, real integration flows, and E2E evidence are still pending.
