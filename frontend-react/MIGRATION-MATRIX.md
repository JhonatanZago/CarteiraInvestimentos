# Angular → React · Primeiro marco

| Angular | React | Contrato preservado |
| --- | --- | --- |
| `app.routes.ts` | `src/App.tsx` | `/login`, `/cadastro`, `/visao-geral`, `/dashboard` e fallback |
| `AuthService` | `src/features/auth/auth-session.tsx` | login, cadastro, refresh, logout e sessão em memória |
| `auth.interceptor.ts` | `src/core/api/api-client.ts` | cookies, Bearer, retry único após `401` e limpeza |
| `authGuard` / `adminGuard` | `src/features/auth/guards.tsx` | redirecionamentos e isolamento USER/ADMIN |
| `DashboardApiService` | `src/core/api/portfolio-api.ts` | `GET /api/v1/dashboard/carteiras/:id` |
| `InsightsApiService` | `src/core/api/portfolio-api.ts` | indicadores, evolução, proventos e análise cambial |
| `CarteirasApiService` | `src/core/api/portfolio-api.ts` | listagem paginada de carteiras |
| `api.models.ts` | `src/core/api/models.ts` | DTOs usados no primeiro marco |
| layouts Angular | `src/layouts/AppShell.tsx` e `src/features/auth/AuthPages.tsx` | shell, tema, sidebar, header e autenticação |

## Rotas migradas no primeiro marco

- Público: `/login`, `/cadastro`.
- Autenticado: `/visao-geral`, `/dashboard`, `/dashboard/:carteiraId`.
- Protegido por ADMIN: `/admin/*` (shell de autorização pronto; páginas completas ficam após aprovação).

## Fora do primeiro marco

Carteiras CRUD, ativos, posições, compras, vendas, histórico, corretoras e administração completa permanecem no Angular até aprovação visual/funcional.
