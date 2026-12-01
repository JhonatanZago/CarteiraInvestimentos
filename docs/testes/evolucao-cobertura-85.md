# Evolução da cobertura JaCoCo

## Etapa 09 — cobertura global aprovada

Execução global serial aprovada em 01/12/2026, sem alteração do denominador:

| Métrica | Cobertas | Total | Percentual |
|---|---:|---:|---:|
| Instructions | 11.252 | 11.799 | 95,364% |
| Branches | 922 | 1.057 | 87,228% |
| Lines | 1.553 | 1.625 | 95,5692% |

Resultado: 358 testes, 0 falhas, 0 erros e 1 ignorado. `jacocoTestCoverageVerification` passou com Branch mínimo `0.87`. HTML, XML e CSV estão em `.ci-local-reports/etapa-09/approved-final/`.

## Status

Concluído na Etapa 09. A suíte global atingiu 87,228% de Branches e o quality gate mínimo 0,87 foi aprovado.

## Ciclos medidos

| Ciclo | Testes | Instructions | Branches | Lines | Observação |
|---|---:|---:|---:|---:|---|
| Linha de base | 256 | 10.191/11.719 (86,96%) | 736/1.051 (70,03%) | 1.431/1.609 (88,94%) | XML JaCoCo gerado antes das alterações |
| Adapters/config | 256 | 10.472/11.719 (89,36%) | 782/1.051 (74,41%) | 1.472/1.609 (91,49%) | BRAPI, Twelve Data, Banco Central e AuthProperties |
| Services/auth/DTO | 264 | 10.526/11.690 (90,04%) | 797/1.047 (76,12%) | 1.477/1.605 (91,84%) | O denominador mudou após recompilação do conjunto medido |
| Services adicionais | 268 | 10.544/11.690 (90,20%) | 810/1.047 (77,36%) | 1.474/1.605 (91,84%) | Venda, câmbio, dashboard, indicadores e validações |
| Última execução global | 276 | 10.546/11.690 (90,21%) | 817/1.047 (78,03%) | 1.474/1.605 (91,84%) | Inclui retry HTTP e cenários adicionais de services |

Os números são os contadores absolutos do XML, não percentuais arredondados da página HTML.

## Classes e cenários cobertos

- Adapters BRAPI de cotação e proventos, Twelve Data e Banco Central: respostas válidas, vazias, incompletas, erros HTTP, JSON inválido, fallback e logos.
- `AuthProperties`: defaults, trim, SameSite inválido, caminho inválido e exigência de Secure para `None`.
- `PontoEvolucaoCarteiraResponse`: valores derivados, nulos e investimento zero.
- `AuthService`: cadastro, normalização, duplicidade, login, usuário inativo e refresh/logout inválidos.
- `AcaoRegistrationService`: ticker vazio, ativo inexistente, ownership de exclusão, país/moeda/mercado incompatíveis e metadados incompletos.
- `ExchangeRateService`, `DashboardCarteiraService`, `MarketInsightService` e `VendaService`: cenários de fallback, conversão, posições, proventos, venda e validações.

## Defeitos e limitações observados

- O primeiro Gradle tentou criar o lock em `C:\.gradle`; a execução foi redirecionada para `.gradle-user-home` no workspace.
- Uma execução interrompida deixou `build/test-results` inconsistente e produziu `NoSuchFileException` em `in-progress-results-generic.bin`; `clean` e execução serializada subsequente passaram.
- A última suíte completa passou com 276 testes, sem falhas, e um teste ignorado já existente.
- Ainda faltam cenários suficientes para ultrapassar 85% de branches. Não foram adicionadas exclusões nem alterada a regra de medição.
- O último ciclo adicionou refresh de cotações, corretoras, Carteira, snapshots, administração e combinações adicionais de BRAPI/JWT. A última execução global posterior ficou inválida por EOF/NoSuchFileException do runner; seus contadores não foram incorporados como evidência.

## Validação 81.6 — 24/11/2026

A sequência separada foi executada com `GRADLE_USER_HOME=.gradle-user-home-validation`:

1. `clean --no-daemon`: PASS, código 0.
2. `test --no-daemon --no-parallel --max-workers=1 --info`: FAIL, 284 testes executados, 12 falhas, 0 erros e 1 ignorado.
3. Repetição de `test` sem `clean`: FAIL no fechamento do reporter binário com `NoSuchFileException` em `build/test-results/test/binary/in-progress-results-generic.bin`.

Na primeira execução após `clean`, as 12 falhas foram `NoClassDefFoundError` para `CorretoraLogoRegistry`, `MarketInsightService$IndicadoresEmCache` e `CalculadoraMovimentacao`; os `.class` apareceram depois no diretório de saída. Isso caracteriza instabilidade de outputs/classpath do executor, não uma base segura para medir cobertura.

O XML JaCoCo válido de 281 testes foi removido pelo `clean`. Por isso não há novo contador nem ranking absoluto nesta rodada. A última linha de base válida continua sendo 10.697/11.690 instructions (91,51%), 828/1.047 branches (79,08%) e 1.491/1.605 lines (92,90%).

Ranking de investigação herdado da última evidência disponível, ainda sem confirmação absoluta pelo XML nesta rodada:

1. `BrapiCotacaoAdapter`
2. `AcaoRegistrationService`
3. `ExchangeRateService`
4. `DashboardCarteiraService`
5. `VendaService`
6. `RestClientConfig`

Nenhum teste novo foi criado no ciclo 81.6 e o quality gate não foi alterado.

## Pendências

1. Cobrir os 74 branches restantes para atingir pelo menos 891/1.047, priorizando `BrapiCotacaoAdapter`, `AcaoRegistrationService`, `ExchangeRateService`, `DashboardCarteiraService`, `VendaService` e `RestClientConfig`.
2. Executar `clean test jacocoTestReport jacocoTestCoverageVerification`.
3. Somente após aprovação, alterar o gate para Instructions `0.8501`, Branches `0.8501` e Lines `0.85`.

O detalhamento da tentativa final está em `docs/testes/validacao-final-cobertura-85.md`.

## Comando 82 — Ãºltima evidÃªncia Ã­ntegra

Depois do rollback do experimento BRAPI, a suÃ­te global passou com 312 testes, 0 falhas, 0 erros e 1 ignorado preexistente. O XML JaCoCo Ã­ntegro registrou 10.937/11.690 instructions (93,56%), 867/1.047 branches (82,81%) e 1.514/1.605 lines (94,33%).

Foram cobertos cenÃ¡rios de redefiniÃ§Ã£o de senha, conversÃµes monetÃ¡rias, validaÃ§Ãµes nulas, ViaCEP/CVM, placeholders JWT, retry HTTP, dashboard/cÃ¢mbio e metadados incompletos na revalidaÃ§Ã£o. Ainda faltam 24 branches para superar 85%; o quality gate permanece inalterado. Os relatÃ³rios vÃ¡lidos foram preservados em `.ci-local-reports/82/`.

## Comando 82.1

Após o primeiro lote, a medição íntegra registrou 298 testes, 0 falhas, 0 erros e 1 ignorado: Instructions 10.862/11.690 (93,13%), Branches 853/1.047 (81,47%) e Lines 1.505/1.605 (93,77%).

Foram adicionados cenários para BRAPI, Twelve Data e BRAPI Income. Os testes direcionados passaram. A execução global forçada posterior chegou a 309 testes, mas terminou com 6 falhas concentradas em `BrapiCotacaoAdapterTest`; seu XML não foi usado como linha de base.
