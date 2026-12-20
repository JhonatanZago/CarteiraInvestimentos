# Proposal

## Why

O frontend React já possui a estrutura do primeiro marco, mas ainda usa uma camada visual esmeralda e efeitos simplificados, distante da referência aprovada Midnight Sapphire. Esta change melhora somente apresentação, interação, temas, estados e testes visuais, preservando a estrutura, os contratos e o comportamento financeiro existentes.

## What Changes

- Substituir os tokens visuais esmeralda por Midnight Sapphire dark/light no ThemeProvider existente.
- Refinar fundo, superfícies, contraste, tipografia, densidade, bordas, sombras e iluminação ambiente.
- Adicionar efeitos interativos reais e seletivos nos cards, tabelas, gráficos, listas e navegação, usando as implementações verificadas do React Bits quando compatíveis.
- Melhorar gráfico de evolução, donut de alocação, loading/skeleton, microinterações e transições sem alterar dados ou cálculos.
- Criar auditoria visual inicial, matriz de diferenças, screenshots e evidências em `.ci-local-reports/etapa-20-premium-refinement/`.
- Executar typecheck, build, Vitest, Playwright Chromium e OpenSpec strict.
- Manter Angular, backend, banco, contratos REST, autenticação, RBAC e navegação existentes.

## Capabilities

### New Capabilities

- `midnight-sapphire-visual-system`: tokens, temas, contraste, iluminação, superfícies, tipografia e densidade da interface.
- `interactive-finance-effects`: efeitos de cursor, glass, reflexos, listas, navegação, gráficos, loading e transições acessíveis.
- `visual-quality-gates`: matriz de diferenças, comparação visual, evidências de navegador e regressão visual.

### Modified Capabilities

- Nenhuma capability financeira ou REST será modificada; os efeitos consomem os mesmos dados e rotas existentes.

## Impact

- Altera somente `frontend-react/` e adiciona artefatos de QA/OpenSpec.
- Não altera `frontend/`, Java, Spring Boot, banco, migrations, JWT, RBAC, contratos REST ou regras financeiras.
- A referência `midnight-sapphire/reference/*` e `premium-wealth-react.zip` não existem no workspace atual; isso será evidenciado como bloqueio de comparação oficial.
- Os componentes React Bits serão verificados por catálogo, API e licença antes de qualquer integração; Taste Skill não está instalado neste ambiente.
