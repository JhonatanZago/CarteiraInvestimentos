# Etapa 19 — temas e circular reveal

## Implementado

- Tokens semânticos em `frontend-react/src/styles/theme.css`.
- Sapphire Light: fundo perolado, superfícies claras, bordas suaves, sombras azuladas e estados adaptados.
- Midnight Sapphire: tokens escuros preservados e inconsistências centralizadas.
- `transitionTheme` em `frontend-react/src/core/theme/theme-transition.ts`.
- View Transition API com `clip-path` circular, origem no clique, raio até o canto mais distante e duração de 850ms.
- Fallback para navegadores sem View Transition API e `prefers-reduced-motion`.
- Persistência em `localStorage` com a chave `ci-theme`.
- Ativação por mouse e teclado no botão do header.

## Evidências

As capturas e o vídeo estão em `.ci-local-reports/etapa-19-themes/`:

- `dark.png`
- `light.png`
- `back-dark.png`
- `page@*.webm`

Build React e Vitest passaram após a alteração. Backend, Angular, rotas e contratos REST não foram alterados.
