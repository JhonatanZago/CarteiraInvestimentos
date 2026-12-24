# Design

## Context

O Angular existente expõe rotas públicas e protegidas, usa `/api/v1`, envia `withCredentials`, mantém o access token em memória e renova a sessão uma vez após `401`. O dashboard consulta carteira, indicadores de mercado, evolução, proventos e análise cambial. O backend e os contratos existentes são a fonte de verdade.

## Goals / Non-Goals

**Goals:**

- Entregar um `frontend-react` executável com App Shell, login, cadastro e dashboard real no primeiro marco.
- Preservar contratos REST, sessão, RBAC, valores financeiros e estados honestos.
- Concentrar tokens visuais e componentes reutilizáveis, com performance e acessibilidade suficientes para desktop e touch.
- Deixar uma matriz rastreável de equivalência entre rotas, serviços, modelos e comportamentos Angular/React.

**Non-Goals:**

- Migrar páginas pós-dashboard antes da aprovação do primeiro marco.
- Alterar Java, Spring Boot, banco, migrations, JWT, regras financeiras ou infraestrutura de serving definitiva.
- Adicionar mocks, novos endpoints, armazenamento persistente de credenciais ou bibliotecas redundantes.

## Decisions

1. **Cliente isolado em `frontend-react/`.** Vite e TypeScript permitem validar a migração sem tocar no Angular. Alternativa rejeitada: substituir o `frontend/` agora, pois impediria rollback e violaria a aprovação por marco.
2. **API centralizada com `fetch` + TanStack Query.** Um cliente HTTP pequeno mantém `credentials: 'include'`, injeta Bearer em memória e coordena refresh/retry; Query controla cache, loading e erro. Alternativa rejeitada: duplicar chamadas por componente ou persistir tokens em localStorage.
3. **React Router com guards no loader/contexto de sessão.** Rotas preservam as URLs existentes e a autorização ADMIN ocorre antes da consulta protegida. Alternativa rejeitada: esconder links sem bloquear navegação.
4. **Tokens CSS próprios e efeitos progressivos.** A referência local Premium Wealth 3.0 define cores, contraste, raios, sombras, espaçamento e temas; Glass Surface será aplicado por tabela, não célula. Componentes React Bits e transições só entram após verificar nome, API, licença e suporte a reduced motion. Alternativa rejeitada: trocar efeitos por cópias genéricas sem verificar a fonte.
5. **Dados sempre vindos da API.** Query não terá fallback fictício; loading, vazio e erro são estados explícitos. Gráficos renderizam apenas pontos recebidos e usam tooltip/crosshair acessíveis.
6. **Cobertura incremental no marco.** Vitest cobre cliente HTTP, sessão, guards e componentes críticos; Playwright valida Chromium contra backend de validação. A meta global de 86% fica como critério da migração completa, não como justificativa para remover testes Angular.

### Matriz de equivalência inicial

| Angular | React no primeiro marco | Contrato preservado |
|---|---|---|
| `app.routes.ts` | `src/app/router.tsx` | URLs públicas, protegidas, admin e dashboard |
| `AuthService` | `src/features/auth/auth-session.ts` | login, cadastro, refresh, me, logout, sessão em memória |
| `auth.interceptor.ts` | `src/core/api/api-client.ts` | cookies, Bearer, retry único após `401`, limpeza |
| `authGuard` / `adminGuard` | `RequireAuth` / `RequireAdmin` | redirecionamento e isolamento USER/ADMIN |
| `DashboardApiService` | `src/features/dashboard/dashboard.api.ts` | `GET /api/v1/dashboard/carteiras/:id` |
| `InsightsApiService` | `src/features/dashboard/insights.api.ts` | indicadores, evolução, proventos e moedas |
| `CarteirasApiService` | `src/features/portfolio/portfolios.api.ts` | listagem e contexto de carteira |
| `api.models.ts` | `src/core/api/models.ts` | DTOs usados no marco, sem conversão financeira |
| layouts Angular | `src/layouts/AppShell.tsx` / `AuthLayout.tsx` | sidebar, header, tema e área de conteúdo |

## Risks / Trade-offs

- [Protótipo ausente] → usar as referências PNG locais e parar no marco para aprovação; incorporar o zip quando fornecido, sem bloquear contratos.
- [Refresh concorrente] → serializar uma promessa de refresh no cliente HTTP e permitir apenas um retry por requisição.
- [CORS/cookies no dev] → manter proxy Vite alinhado ao `frontend/proxy.conf.json` e validar com backend real antes de qualquer troca de infraestrutura.
- [Efeitos pesados em tabelas] → uma superfície glass por tabela, CSS limitado e `prefers-reduced-motion`; medir screenshot e interação no navegador.
- [Divergência visual] → capturar screenshots do marco e comparar com `docs/design-reference/` e referências existentes antes de pedir aprovação.

## Comando 17 migration extension

The implementation frontier is extended beyond the dashboard to the existing Angular routes. React adapters must consume the existing `/api/v1` contracts, and incomplete parity or coverage remains reported as BLOCKED. The final Angular replacement and serving/proxy switch remain outside this turn pending explicit approval.

## Migration Plan

1. Criar e instalar apenas dependências compatíveis, gerar shell e cliente API.
2. Implementar sessão real, rotas públicas/protegidas, login/cadastro e testes de boundary.
3. Implementar dashboard real, estados, interações e tokens visuais.
4. Executar build, Vitest, Playwright Chromium e backend de validação; abrir no navegador e capturar evidências.
5. Interromper para aprovação visual/funcional. Até lá, `frontend/` continua sendo a execução padrão e rollback é simplesmente não promover `frontend-react/`.
6. Após aprovação, migrar as páginas restantes em etapas separadas e somente no fim preparar serving/proxy definitivo.

## Open Questions

- O arquivo `premium-wealth-react.zip` e qualquer configuração inicial de parâmetros React Bits precisam ser disponibilizados se a referência local não representar a versão aprovada.
