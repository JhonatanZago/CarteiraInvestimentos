# Diagnóstico da infraestrutura Gradle — 81.8

Data da validação: 24/11/2026.

## Escopo e evidências

Foi preservada uma cópia dos resultados anteriores antes de qualquer limpeza em `.ci-local-reports/81.8/`. A evidência inclui configurações Gradle, classes compiladas, resultados XML, relatório JaCoCo e logs das execuções.

Não foram alterados código de produção, testes, dependências, versão do Gradle ou quality gate.

## Ambiente e configuração observados

- Gradle wrapper: 9.5.1.
- Gradle daemon: Temurin 17.0.14, `-Xmx512m`.
- Executor de testes: Temurin 21.0.12.1, `-Xmx512m`.
- Toolchain Java configurado: 21.
- Execuções diagnósticas: `--no-daemon --no-parallel --max-workers=1 --no-build-cache --no-configuration-cache --no-watch-fs`.
- `GRADLE_USER_HOME` foi definido para `.gradle-user-home-validation`, evitando o caminho global vazio/ambíguo.
- Não foram encontrados scripts customizados removendo `build/classes` ou `build/test-results`.

A inspeção de memória/disco do Windows ficou parcialmente limitada pelo ambiente Codex (`Win32_OperatingSystem` retornou Access Denied). Não foram alteradas permissões, antivírus ou caches globais.

## Investigação das 12 falhas

As falhas históricas envolveram:

- `CalculadoraMovimentacaoTest`: 2 métodos.
- `CorretoraRegistrationServiceTest`: 5 métodos.
- `MarketInsightEvolutionTest`: 3 métodos.
- `MovimentacaoFinanceiraServiceTddTest`: 2 métodos.

Os erros foram `NoClassDefFoundError`/`ClassNotFoundException` para `CorretoraLogoRegistry`, `MarketInsightService$IndicadoresEmCache` e `CalculadoraMovimentacao`.

As fontes existem, os pacotes estão corretos e os três `.class` estavam fisicamente presentes em `build/classes/java/main`. `compileJava --rerun-tasks` e `compileTestJava` passaram. O classpath `testRuntimeClasspath` também foi resolvido com sucesso.

Depois da recompilação forçada, os quatro grupos afetados passaram isoladamente. Portanto, a causa comprovada não é classe ausente no código nem dependência declarada ausente. O diagnóstico mais forte é inconsistência transitória entre outputs incrementais/classpath e o executor de testes. A causa interna exata que removeu ou tornou invisíveis os `.class` na execução histórica não foi reproduzida.

## Reporter binário

O erro histórico em `build/test-results/test/binary/in-progress-results-generic.bin` ocorreu no fechamento de `DefaultRootTestEventReporter`/`SerializableTestResultStore`.

Após a recompilação forçada, o teste direcionado, a suíte global e a geração JaCoCo passaram sem `NoSuchFileException`. Não há evidência de tarefa customizada removendo o arquivo. Assim, o problema do reporter foi reproduzido historicamente, mas não foi isolado como bug confirmado do Gradle 9.5.1; permanece compatível com o mesmo problema de ciclo de vida/output do executor. Não foi alterada a versão do Gradle.

## Matriz executada

| Tentativa | Configuração | Resultado |
|---|---|---|
| Compilação Java | `compileJava --rerun-tasks`, caches/configuration cache/file watching desabilitados | PASS |
| Compilação de testes | `compileTestJava`, mesmas restrições | PASS |
| Classes afetadas isoladas | 4 classes, serial, logs individuais | PASS; nenhum `NoClassDefFoundError` |
| Suíte global sem `clean` | serial, sem caches e sem file watching | PASS, código 0 |
| JaCoCo + quality gate atual | após suíte global | PASS, código 0 |
| `clean` explícito | `clean --rerun-tasks` | PASS, código 0 |
| Suíte após `clean` | serial, sem caches e sem file watching | BLOCKED: wrapper terminou com código `-1` durante a execução, sem XML final; deixou dois processos Java órfãos, posteriormente encerrados |

Não houve nova tentativa cega da última execução limpa.

## Resultado válido recuperado

O resultado completo imediatamente anterior ao `clean` foi preservado em `.ci-local-reports/81.8/after-full/`:

- 289 testes.
- 0 falhas.
- 0 erros.
- 1 ignorado.
- Instructions: 10.733/11.690 — 91,81%.
- Branches: 832/1.047 — 79,47%.
- Lines: 1.495/1.605 — 93,15%.
- Quality gate atualmente configurado: PASS.

Essa execução não comprova os critérios futuros de cobertura acima de 85% para branches; a evolução de cobertura foi deliberadamente suspensa neste diagnóstico.

## Correções aplicadas

Nenhuma correção permanente foi aplicada. A única mitigação usada foi operacional: `GRADLE_USER_HOME` local e recompilação forçada para separar estado incremental de execução dos testes. Não há base suficiente para alterar `build.gradle`, outputs, dependências ou versão do Gradle.

## Procedimento reproduzível recomendado

```powershell
$env:GRADLE_USER_HOME = Join-Path (Get-Location) '.gradle-user-home-validation'
\.gradlew.bat compileJava --rerun-tasks --no-daemon --no-parallel --max-workers=1 --no-build-cache --no-configuration-cache --no-watch-fs --stacktrace
\.gradlew.bat compileTestJava --no-daemon --no-parallel --max-workers=1 --no-build-cache --no-configuration-cache --no-watch-fs --stacktrace
\.gradlew.bat test --no-daemon --no-parallel --max-workers=1 --no-build-cache --no-configuration-cache --no-watch-fs --stacktrace --info
\.gradlew.bat jacocoTestReport jacocoTestCoverageVerification --no-daemon --no-parallel --max-workers=1 --no-build-cache --no-configuration-cache --no-watch-fs --stacktrace
```

## Estado final

A compilação isolada, os testes afetados, a suíte não limpa, JaCoCo e o quality gate passaram. A estabilidade limpa/reproduzível ainda não está comprovada porque a execução posterior a `clean` foi interrompida pelo ambiente e deixou processos filhos órfãos. Não declarar a infraestrutura como estabilizada nem arquivar qualquer change até repetir essa sequência em um PowerShell fora do ambiente Codex ou até obter uma segunda execução limpa concluída.
