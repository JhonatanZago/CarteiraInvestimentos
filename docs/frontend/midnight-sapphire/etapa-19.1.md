# Etapa 19.1 — refinamento visual e reveal real

## Causas encontradas

1. O patrimônio e o select mantinham backgrounds hardcoded no CSS base, com especificidade maior que os tokens do tema claro.
2. A tentativa anterior de animar `::view-transition-new(root)` através de `Element.animate({ pseudoElement })` não aparecia como animação de 850ms no Chromium; apenas os crossfades padrão de 180–200ms eram observáveis.

## Correções

- O patrimônio claro agora usa `linear-gradient(125deg, #fff, #dce6ff, #c4d2f8)` com texto escuro, borda safira translúcida e reflexo preservado.
- Select, search, tooltip e estados claros recebem fundo perolado/branco, texto `#172033`, borda `#ccd7e8` e `color-scheme: light`.
- O reveal usa `::view-transition-new(root)` com keyframes CSS, custom properties de origem/raio e duração de `0.85s`.
- O tema ainda é aplicado dentro do callback síncrono de `startViewTransition`, com `flushSync`, fallback e limpeza em `finally`.

## Evidência Chromium

O pseudo-elemento computou:

```json
{"animationName":"theme-circular-reveal","duration":"0.85s","theme":"light"}
```

O botão foi medido em `x=1387`, `y=17`, `35x35`; o raio calculado foi `1422.61px`. Capturas intermediárias e vídeo estão em `.ci-local-reports/etapa-19.1/`.
