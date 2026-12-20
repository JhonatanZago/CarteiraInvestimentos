# Arquitetura visual proposta — diagnóstico para reconstrução

## Estrutura alvo

```text
App
├── ThemeProvider
├── AuthProvider
├── Router
│   ├── PublicLayout
│   └── AppShell
│       ├── GlobalBackground
│       ├── Header
│       ├── NavigationRail / Sidebar
│       └── PageContainer
│           ├── PageHeader
│           └── RouteContent
└── Global feedback/dialogs
```

A proposta mantém os componentes que já existem quando adequados e evita criar uma segunda arquitetura. O `AppShell` deve permanecer estável; somente `RouteContent` troca durante a navegação.

## Biblioteca candidata

`PageHeader`, `GlassPanel`, `PremiumCard`, `MetricCard`, `GlassTable`, `FinancialValue`, `AssetLogo`, `ChartPanel`, `StatusBadge`, `PremiumButton`, `PremiumInput`, `PremiumSelect`, `PremiumDialog`, `LoadingState`, `EmptyState`, `ErrorState`, `Toast` e `ThemeToggle`.

Antes de criar qualquer componente, reutilizar `components/sapphire.tsx`, `components/States.tsx` e os componentes de efeitos existentes. A auditoria encontrou implementação local de efeitos, mas não dependências dos pacotes React Bits; a equivalência visual precisa ser verificada no navegador antes de ser declarada.

## Tokens

Manter tokens estruturais fora de `[data-theme]`: grid, espaçamento, tipografia, raio, alturas, breakpoints e duração. Dentro do tema devem ficar apenas background, surfaces, texto, borda, primary/accent, reflexos, sombras, resultado financeiro, eixos e tooltips.

O arquivo efetivo de tokens da Etapa 03.1 é `frontend-react/src/styles/design-tokens.css`. Ele mantém aliases para a base legada, mas centraliza os valores semânticos finais de Midnight Sapphire e Pearl Sapphire, além das variantes glass e estados financeiros. A limpeza de folhas antigas permanece condicionada à migração das páginas e aos testes de regressão.

## Regras de preservação

- O layout aprovado de `reference/dashboard.png` é a referência visual, não um background.
- Angular continua sendo referência funcional, não visual.
- O backend continua sendo fonte de contratos e cálculos.
- Camadas decorativas não devem capturar pointer events.
- Foco de teclado, reduced motion, contraste WCAG AA e responsividade permanecem requisitos.
