# Plano para Etapa 04 — Dashboard

1. Mapear `DashboardCarteira`, evolução, composição e renda com seus contratos reais.
2. Substituir gradualmente KPI local por `MetricCard`/`FinancialValue` sem alterar cálculos.
3. Integrar `PortfolioEvolutionChart` somente com pontos reais e disponibilidade explícita.
4. Integrar `DonutChart` com composição real; não renderizar pizza quando a composição não existir.
5. Migrar posições e movimentações para `DataTable`/identidades.
6. Comparar patrimônio, resultado, rentabilidade e escalas antes de aprovar.

Possíveis inconsistências a investigar na Etapa 04: patrimônio atual versus série de evolução, resultado diário versus rentabilidade e escala monetária dos eixos. Nenhuma correção financeira foi feita nesta etapa.
<<<<<<< HEAD
# Etapa 04.1 — implementação inicial

O Dashboard produtivo passa a consumir os cartões financeiros Sapphire compartilhados. A fonte dos indicadores permanece nos DTOs de `portfolioApi`; dados da demonstração não são importados para a rota produtiva.

Indicadores integrados nesta etapa: patrimônio atual (`valorAtual`), capital investido (`valorInvestido`), resultado não realizado (`resultado`), proventos dos últimos doze meses (`IncomeSummary.recebidosUltimosDozeMeses`), rentabilidade (`rentabilidadePercentual`) e quantidade de ativos (`quantidadeAtivos`).

Gráficos, posições e movimentações permanecem preservados para as etapas posteriores. A validação autenticada renderizada continua pendente.
=======
>>>>>>> test/module-12-ci-validation
