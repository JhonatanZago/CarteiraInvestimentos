# Auditoria React — Etapa 01

Data da auditoria: 2026-12-11. Escopo: diagnóstico somente; nenhum código produtivo foi alterado nesta etapa.

## Diagnóstico executivo

O frontend React publicado que foi identificado é `frontend-react`, servido em `http://127.0.0.1:4300` pelo serviço `frontend-react` do Docker. Não havia outro Vite/Angular ativo nas portas verificadas. O Angular original continua no diretório `frontend` e não está publicado pelo compose atual.

As causas comprovadas das regressões são:

1. O `AppShell` é compartilhado no React, mas os materiais visuais do dashboard estão acoplados a seletores como `.wealth-shell:has(.dashboard-page)`. As páginas de recursos são envolvidas por superfícies e regras diferentes.
2. O tema é centralizado em `ThemeProvider`, porém há várias camadas CSS concorrentes (`styles.css`, `theme.css`, `refinement.css`, `dashboard-foundation.css`, `dashboard-materials.css` e `unified-sapphire.css`) com cores literais, overrides e regras específicas do dashboard.
3. O React não possui paridade funcional completa com o Angular. Compras, histórico agregado e Minha Conta são rotas provisórias/ausentes no React atual, apesar de existirem contratos ou fluxos equivalentes no sistema anterior.
4. A validação autenticada ficou bloqueada: a sessão de navegador autorizada não estava disponível e as rotas protegidas redirecionaram para `/login?returnUrl=...`. Não foram usados dados reais nem credenciais.

## Skills aplicadas

- `midnight-sapphire-design`: definiu a referência imutável, a separação entre material e geometria e a exigência de validar o navegador real.
- `playwright-interactive`: orientou a captura em Chromium, múltiplas viewports, temas e registro de console/rede.
- `redesign-existing-projects`: orientou inventário antes de refatoração e preservação das integrações existentes.
- `openspec-explore`: orientou o levantamento de mudanças abertas sem arquivar ou marcar tarefas como concluídas.

Também foi tentado o acesso pela superfície CUA para inspeção manual; o host de navegador não estava disponível nesta execução.

## Runtime identificado

| Item | Resultado |
|---|---|
| Frontend publicado | `frontend-react`, Docker, porta `4300` |
| Backend | Spring Boot, porta `8081` |
| Banco | PostgreSQL, porta publicada pelo compose em `5433` |
| Angular | fonte em `frontend`; serviço não presente no compose atual |
| Vite 5173/5174 | não estavam ativos na verificação |
| Build servido | bundle com asset `/assets/index-DYXwpmLo.js` |
| Referência | `reference/dashboard.png`, 1672×941, SHA-256 `587A8318EB9B600B530414E651B9E14D994F23AD5EB87569B6CBD7CA33004D34` |

## Arquitetura React atual

- Entrada: `frontend-react/src/main.tsx`.
- Router e composição: `frontend-react/src/App.tsx`.
- Providers: `QueryClientProvider`, `ThemeProvider`, `BrowserRouter` e `AuthProvider`.
- Shell: `frontend-react/src/layouts/AppShell.tsx`.
- Dashboard: `features/dashboard/DashboardPage.tsx`.
- Recursos: `features/ResourcePages.tsx` e `features/AdminUsersPage.tsx`.
- Autenticação: `features/auth/*`.
- API: `core/api/api-client.ts`, `portfolio-api.ts`, `resources-api.ts`.
- Tokens/tema: `core/theme/ThemeProvider.tsx`, `styles/theme.css` e `styles/unified-sapphire.css`.
- Efeitos: `components/effects/WealthEffects.tsx`; não há pacotes React Bits instalados, apenas implementações locais com nomes equivalentes.
- Gráficos: Recharts.
- Ícones: lucide-react.

## Rotas e proteção

Rotas públicas: `/login`, `/cadastro`, `/esqueci-minha-senha`, `/redefinir-senha`.

Rotas autenticadas: `/visao-geral`, `/dashboard`, `/dashboard/:carteiraId`, `/carteiras`, `/carteiras/:carteiraId/posicoes`, `/acoes`, `/historico/:acaoId`, `/vendas`, `/corretoras`, `/compras`, `/historico`, `/proventos`, `/conta`. Administração: `/admin`, `/admin/usuarios`, `/admin/corretoras`.

Durante a captura, as rotas protegidas retornaram o shell HTTP 200, mas terminaram no login por ausência de sessão válida. Isso é evidência de guard de autenticação ativo, não de funcionalidade da página protegida.

## Evidências e limitações

Foram capturadas 88 imagens: 11 rotas, 4 viewports (`1920×1080`, `1440×900`, `1280×720`, `390×844`) e 2 temas. O índice está em [`screenshots-index.json`](../../.ci-local-reports/frontend-reconstruction/etapa-01/screenshots-index.json).

As páginas públicas foram renderizadas. O conjunto protegido não pode ser considerado aprovado visual ou funcionalmente porque foi redirecionado ao login. O erro de console observado foi a tentativa esperada de refresh sem sessão (resposta HTTP 400); não foram registrados tokens ou credenciais.

Nenhum processo foi encerrado e nenhum arquivo de produção foi modificado nesta etapa.
