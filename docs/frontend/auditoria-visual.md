# Auditoria visual — Etapa 01

## Referência

`reference/dashboard.png` foi preservada e identificada como 1672×941, SHA-256 `587A8318EB9B600B530414E651B9E14D994F23AD5EB87569B6CBD7CA33004D34`. Os arquivos auxiliares `reference/layout.css`, `reference/ReferenceLayout.tsx` e `visual-qa/compare.mjs` também estão presentes.

## Captura atual

O Chromium capturou a origem publicada `http://127.0.0.1:4300` em 4 viewports e 2 temas. O conjunto contém 88 imagens e está organizado em:

`.ci-local-reports/frontend-reconstruction/etapa-01/{desktop1920,desktop1440,desktop1280,mobile390}/{dark,light}/`

O índice completo está em [`screenshots-index.json`](../../.ci-local-reports/frontend-reconstruction/etapa-01/screenshots-index.json).

## Resultado observável

| Verificação | Resultado | Limite |
|---|---|---|
| HTTP do frontend publicado | OBSERVADO: 200 em todas as URLs testadas | não prova funcionalidade |
| Rotas públicas | OBSERVADO: `/login` e `/cadastro` renderizam | integração real pendente |
| Rotas protegidas | BLOQUEADO: redirecionadas ao login sem sessão | precisa sessão autorizada |
| Overflow horizontal | OBSERVADO: `false` nas 88 capturas | não substitui inspeção autenticada |
| Console | OBSERVADO: refresh sem sessão retorna 400 | esperado no cenário sem sessão |
| Comparação autenticada com referência | BLOQUEADO | não havia sessão/browser autorizado |

## Causas visuais comprovadas por código

- O dashboard possui material específico em `dashboard-materials.css` e `dashboard-foundation.css`; páginas de recursos não consomem a mesma composição de superfícies.
- O `ThemeProvider` aplica `data-theme` no elemento raiz e persiste `ci-theme`, mas a cascata ainda contém estilos concorrentes e cores hardcoded.
- O seletor `.wealth-shell:has(.dashboard-page)` acopla aparência à rota/dashboard, explicando por que header, background e cards podem mudar na navegação.
- A existência de `EmptyPage` para `/compras`, `/historico`, `/proventos` e `/conta` explica as telas de indisponibilidade observadas no código, embora sem sessão não tenha sido possível vê-las no browser.

## Comparação histórica disponível

O baseline anterior do utilitário `visual-qa/compare.mjs` registrou `pass=false` e similaridade global `0.11479376515871846`, com diferenças também nas regiões de header, navigation, KPIs, charts, positions e activity. Esse resultado é evidência histórica do desvio, não uma nova aprovação da publicação 4300; o servidor de desenvolvimento usado naquela execução não estava ativo nesta auditoria.

## Itens que não podem ser marcados PASS

Não foi possível confirmar no navegador autenticado: card de patrimônio, gráficos, tabelas, hover, tooltips, menus, modais, seleção de carteira, ações de compra/venda, logos reais, tema dentro do AppShell e equivalência geométrica entre temas. A razão é bloqueio de sessão/browser autorizado, não ausência presumida.
