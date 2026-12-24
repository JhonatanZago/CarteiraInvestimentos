# Matriz de integração produtiva

| Rota/função | Componentes Sapphire | API/DTO real | Status |
|---|---|---|---|
| Dashboard | cards, charts, tabela, shell | `portfolio-api`, `DashboardCarteira`/evolução | PARTIAL: gráficos Sapphire ainda não ligados |
| Carteiras | PremiumPage, cards, formulários, modais | `resourcesApi.wallets`, `Carteira` | READY/PARTIAL: visual legado ainda existe |
| Detalhes/posições | tabelas, FinancialValue | `resourcesApi.positions`/`Posicao` | PARTIAL |
| Ativos | DataTable, AssetIdentity, filtros | `resourcesApi.assets`, `Acao` | PARTIAL |
| Compras | controles, confirmação, feedback | contrato não recuperado na rota React | BLOCKED |
| Vendas | cards, gráficos, histórico | `resourcesApi.sales`, `Venda` | PARTIAL |
| Histórico | tabela/filtros | rota produtiva provisória | BLOCKED |
| Proventos | cards/gráfico | dados reais não expostos na rota | BLOCKED |
| Corretoras | BrokerIdentity, tabela, status | `resourcesApi.brokers`, `Corretora` | PARTIAL |
| Administração | tabela e feedback | endpoints administrativos existentes | PARTIAL |
| Minha conta | controles/formulários | rota produtiva provisória | BLOCKED |

Esta matriz é planejamento; nenhuma página produtiva foi migrada nesta etapa.
