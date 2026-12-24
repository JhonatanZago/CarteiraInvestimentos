# Plano para Etapa 04 — Dashboard

1. Mapear `DashboardCarteira`, evolução, composição e renda com seus contratos reais.
2. Substituir gradualmente KPI local por `MetricCard`/`FinancialValue` sem alterar cálculos.
3. Integrar `PortfolioEvolutionChart` somente com pontos reais e disponibilidade explícita.
4. Integrar `DonutChart` com composição real; não renderizar pizza quando a composição não existir.
5. Migrar posições e movimentações para `DataTable`/identidades.
6. Comparar patrimônio, resultado, rentabilidade e escalas antes de aprovar.

Possíveis inconsistências a investigar na Etapa 04: patrimônio atual versus série de evolução, resultado diário versus rentabilidade e escala monetária dos eixos. Nenhuma correção financeira foi feita nesta etapa.
