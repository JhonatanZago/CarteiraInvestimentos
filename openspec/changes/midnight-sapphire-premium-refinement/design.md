# Design

## Context

O primeiro marco React está em `frontend-react/`, com shell, auth, dashboard, `ThemeProvider`/transição circular já existentes, Recharts, TanStack Query, Lucide e CSS compartilhado. A referência oficial Midnight Sapphire entregue no workspace não está disponível nos caminhos pedidos; existe apenas a imagem local Premium Wealth anterior.

## Goals / Non-Goals

**Goals:**

- Refinar a implementação existente sem trocar rotas, serviços ou modelos.
- Centralizar Midnight Sapphire em `src/styles/theme.css` e aplicar os tokens ao shell, auth, dashboard e páginas compartilhadas.
- Criar efeitos reutilizáveis em `src/components/effects/`, com fallback CSS e reduced motion.
- Provar movimento real por navegador, não apenas presença de handlers.

**Non-Goals:**

- Reescrever o dashboard ou migrar novas funcionalidades.
- Criar dados de demonstração, alterar APIs ou usar a imagem de referência como background.
- Promover a comparação local como aprovação oficial quando a referência Midnight Sapphire estiver ausente.

## Decisions

1. **Tokens no ThemeProvider existente.** O atributo `data-theme` continua sendo a fonte única; nenhuma segunda store de tema será criada.
2. **Efeitos isolados.** `SpotlightSurface`, `ReflectiveCard`, `GlassSurface`, `AnimatedList` e `CardNav` serão componentes compartilhados. Se o catálogo React Bits não expuser a API/licença necessária, o efeito não será renomeado como original; será documentado como fallback e limitado ao comportamento verificável.
3. **CSS variables para cursor.** Posição do cursor será escrita em propriedades CSS no elemento interativo, evitando setState a cada movimento e loops de renderização.
4. **Glass por superfície.** Tabelas terão uma única superfície glass compartilhada e hover por linha; células não receberão filtros independentes.
5. **Gráficos continuam API-driven.** Recharts recebe somente evolução/alocação vindas do backend. Crosshair e tooltip exibem o ponto selecionado; nenhum ponto é criado para preencher a composição.
6. **QA separado da aplicação.** Evidências ficam em `.ci-local-reports/etapa-20-premium-refinement/`; fixtures só entram em testes e nunca no fluxo operacional.

## Risks / Trade-offs

- [Referência Midnight Sapphire ausente] → marcar BLOCKED, usar a referência local apenas para auditoria parcial e não declarar aprovação visual oficial.
- [Dependência externa sem API/versão verificável] → inspecionar catálogo e manter fallback explícito; não instalar componentes cegamente.
- [Filtro glass caro] → uma superfície por tabela, fallback sem refração e validação de performance.
- [Tema claro com contraste insuficiente] → checar contraste das combinações principais e usar tokens sem neon.
- [Browser UI indisponível] → usar Playwright Chromium e registrar qualquer limitação do host de browser.

## Migration Plan

1. Criar auditoria/matriz e confirmar arquivos ausentes.
2. Ajustar tokens e componentes de efeito compartilhados.
3. Aplicar refinamento ao shell, auth, dashboard e páginas existentes sem mudar APIs.
4. Capturar desktop/mobile e executar interações reais com Playwright.
5. Corrigir somente componentes reprovados, no máximo 12 ciclos por sessão.
6. Rodar quality gates e registrar limitações; não concluir aprovação oficial sem a referência Midnight Sapphire.

## Open Questions

- O usuário precisa fornecer `midnight-sapphire/reference/dashboard.png`, `ReferenceLayout.tsx`, `layout.css` e `visual-qa/compare.mjs` para fechar a comparação oficial.
