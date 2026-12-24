# Guia de uso

- Use `PremiumPage` para páginas de recurso e `AppShell` para rotas autenticadas.
- Use `FinancialValue` para moeda, percentual ou quantidade; não replique `Intl.NumberFormat`.
- Use `AssetIdentity`/`BrokerIdentity` para marcas e fallback seguro.
- Use `DataTable` para estados loading, empty, error e unavailable.
- Use `GlassModal`, `ToastProvider` e `ActionMenu` para feedback e ações.
- Use os gráficos com séries reais via props; omita séries não suportadas em vez de preenchê-las com zero.
