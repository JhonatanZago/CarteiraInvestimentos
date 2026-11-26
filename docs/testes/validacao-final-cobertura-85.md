# Validação final da cobertura JaCoCo

## Status

Não concluída. O quality gate não foi alterado porque a última execução global íntegra ainda não ultrapassou 85% de branches.

## Último relatório íntegro

Gerado a partir de uma execução serializada completa antes das tentativas finais do runner:

- Testes: 284
- Falhas: 0
- Erros: 0
- Ignorados: 1 preexistente
- Instructions: 10.704/11.690 — 91,57%
- Branches: 831/1.047 — 79,37%
- Lines: 1.492/1.605 — 92,96%

O mínimo necessário no denominador atual é 891 branches cobertos; faltavam 60 no último relatório íntegro.

## Investigação do denominador

Os relatórios locais registram a alteração de 11.719 para 11.690 instructions, 1.051 para 1.047 branches e 1.609 para 1.605 lines. Não foram encontrados filtros JaCoCo, exclusões ou alterações de escopo no `build.gradle`. Os arquivos históricos disponíveis não permitem atribuir a diferença especificamente à remoção do Alpha Vantage; a causa histórica permanece não comprovada. O escopo atual continua incluindo as classes compiladas pelo projeto.

## Ranking do último relatório íntegro

| Classe | Branches não cobertos |
|---|---:|
| `BrapiCotacaoAdapter` | 26 |
| `AcaoRegistrationService` | 18 |
| `ExchangeRateService` | 11 |
| `DashboardCarteiraService` | 11 |
| `BrapiIncomeAdapter` | 10 |
| `TwelveDataCotacaoAdapter` | 9 |
| `MovimentacaoFinanceiraService` | 8 |
| `PortfolioSnapshotService` | 7 |
| `UsuarioAdministracaoService` | 7 |
| `MarketInsightService` | 7 |
| `RestClientConfig` | 7 |
| `BancoCentralMarketIndicatorAdapter` | 6 |
| `AuthService` | 6 |
| `VendaService` | 6 |
| `CarteiraService` | 6 |

## Testes adicionados

Foram adicionados cenários para adapters BRAPI/Twelve Data/Banco Central, retry HTTP, autenticação, propriedades, snapshots, refresh de cotação, corretoras, Carteira, vendas, câmbio, dashboard, indicadores e DTOs. Os testes direcionados executados passaram.

## Validação bloqueada

Foram tentadas execuções limpas e serializadas com `--no-daemon --no-parallel --max-workers=1`. O runner apresentou repetidamente:

- `java.io.EOFException` no task `test`;
- `NoSuchFileException` para `build/test-results/test/binary/in-progress-results-generic.bin`;
- em uma tentativa, `test NO-SOURCE` após compilação.

Após essas falhas, os XMLs de resultados ficam incompletos e o JaCoCo mostra cobertura inválida. Não há processos Gradle/Java concorrentes ativos nas verificações realizadas. Nenhuma dependência, configuração de medição ou teste foi removido para contornar o problema.

## Quality gate

Permanece o gate existente. Os limites de 0.8501 para Instructions e Branches e 0.85 para Lines não foram configurados porque a comprovação final ainda não existe.

## Atualização 82.1

Linha de base íntegra recuperada após o lote 1: 298 testes, 0 falhas, 0 erros e 1 ignorado; Instructions 93,13%, Branches 81,47% e Lines 93,77%. Para superar 85% de branches são necessários 891/1.047 ramos cobertos; faltavam 38.

O lote 1 cobriu cenários adicionais de `BrapiCotacaoAdapter` e `TwelveDataCotacaoAdapter`. O lote 2 adicionou cenários de `BrapiIncomeAdapter`, mas a execução global posterior terminou com 309 testes e 6 falhas em `BrapiCotacaoAdapterTest`. A cobertura final e o quality gate elevado permanecem BLOCKED.

Evidências adicionais estão em `.ci-local-reports/82.1/`. O gate não foi alterado.
