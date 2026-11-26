# Validação final — audit-and-stabilize-investment-platform

Data da validação: 24/11/2026.

## Change e OpenSpec

- Change: `audit-and-stabilize-investment-platform`.
- Schema: `spec-driven`.
- Tarefas: 32/32 concluídas segundo `openspec status` e `openspec instructions apply`.
- `openspec validate audit-and-stabilize-investment-platform --type change --strict`: PASS.
- Os artefatos de proposal, design, specs e tasks estão presentes e foram conferidos contra a implementação. A validação estrita emite apenas avisos informativos de que alguns deltas MODIFIED não seriam aplicados automaticamente pelo archive; não há erro de validação.

As evidências das tarefas estão distribuídas no código, testes, baseline, matriz de campos, auditoria de integrações, documentação operacional e relatórios anteriores. As tarefas 10.1 e 10.2 foram verificadas diretamente em `IntegrationProperties`, `CotacaoFacade`, `TwelveDataCotacaoAdapter`, seus testes e `AcaoRegistrationServiceTest`.

## Alpha Vantage

Não há referência operacional a Alpha Vantage em Java, configurações, ambiente, Docker, documentação corrente, testes ou dependências. A única ocorrência fora de material histórico é o texto descritivo da própria tarefa 10.1, que registra o objetivo já concluído.

Referências históricas foram preservadas quando fora do escopo operacional; não foram removidas indiscriminadamente.

## Twelve Data

Confirmado:

- `TwelveDataCotacaoAdapter` é a fonte EUA do fluxo de cotações.
- `CotacaoFacade` não mantém seleção Alpha nem fallback alternativo para EUA.
- Credencial rejeitada gera `ProviderUnauthorizedException` sem expor a chave.
- Chave ausente deixa o adapter sem suporte configurado.
- Respostas incompletas, moeda diferente de USD, preço inválido e payload de erro são rejeitados.
- Ticker inexistente é tratado como recurso não encontrado.
- HTTP 429/5xx é convertido em erro de integração.
- Logo falho não invalida cotação válida.
- Cadastro americano incompleto não persiste ativo.
- Cadastro brasileiro e regras financeiras existentes permanecem fora da alteração.

Os testes usam `MockRestServiceServer`; não foram feitas chamadas reais a provedores.

## Testes direcionados

Comando executado:

```powershell
.\gradlew.bat test --tests "*AcaoRegistrationServiceTest" --tests "*TwelveDataCotacaoAdapterTest" --tests "*CotacaoFacadeTest" --tests "*IntegrationProperties*" --no-daemon --no-parallel --max-workers=1 --stacktrace
```

Resultado: PASS, código Gradle 0. O primeiro transcript via pipeline do PowerShell produziu falso código 1 por tratar o warning de class sharing da JVM como `NativeCommandError`; a repetição sem pipeline confirmou o PASS real.

## Suíte completa

Comando solicitado:

```powershell
.\gradlew.bat clean test jacocoTestReport jacocoTestCoverageVerification --no-daemon --no-parallel --max-workers=1 --stacktrace
```

Resultado dessa forma: FAIL no reporter binário do Gradle, não em uma asserção de teste:

```text
NoSuchFileException:
build/test-results/test/binary/in-progress-results-generic.bin
```

O problema anterior reportado como `EOFException` é a mesma classe de falha no fechamento/serialização do resultado binário. A execução diagnóstica sem `clean`, com `--info`, completou a suíte inteira com `BUILD SUCCESSFUL`; o log identifica todos os contextos até `RefreshTokenConcurrencyTest`, `SecurityCoverageTest`, `SecurityRegressionTest`, `UsuarioAdministracaoSecurityTest`, `FlywayMigrationTest` e demais testes, sem falha de negócio.

Conclusão do executor: a causa comprovada é a combinação intermitente do reporter binário de testes do Gradle 9.5.1 com a limpeza/recriação do diretório de resultados no ambiente atual. Não há evidência de falta de memória, processo Gradle concorrente, `System.exit`, exclusão pelo código ou falha de dependência durante a execução que passou.

O processo usa Java 21.0.12.1 para compilação/testes; o daemon Gradle 9.5.1 foi iniciado pelo wrapper com Java 17.0.14 e heap de 512 MB. O log registra apenas a mensagem de compatibilidade de heap do processo cliente e a escolha normal do daemon, sem `OutOfMemoryError`. O `EOFException` no log do daemon ocorre durante o encerramento do socket depois de o build terminar e não é a causa primária.

As falhas anteriores também foram separadas: sem `GRADLE_USER_HOME`, o wrapper tentou usar `C:\.gradle`; em execução restrita houve `AccessDeniedException` ao ler o cache H2; e a resolução HTTPS de dependências ficou bloqueada pelo sandbox. Com o cache local `.gradle-user-home-validation` e execução autorizada, compilação, testes direcionados e a suíte diagnóstica passaram.

Logs preservados:

- `.ci-local-reports/81.4-directed.log`
- `.ci-local-reports/81.4-full.log`
- `.ci-local-reports/81.4-info.log`

## JaCoCo

Fonte: `build/reports/jacoco/test/jacocoTestReport.xml`, gerado a partir do `test.exec` da execução completa aprovada. A tarefa de cobertura foi executada com `-x test` para não substituir esse arquivo por uma nova tentativa do reporter.

| Métrica | Cobertas | Não cobertas | Total | Percentual |
|---|---:|---:|---:|---:|
| Instructions | 10.697 | 993 | 11.690 | 91,51% |
| Branches | 828 | 219 | 1.047 | 79,08% |
| Lines | 1.491 | 114 | 1.605 | 92,90% |

Testes registrados nos XMLs: 281; falhas: 0; erros: 0; ignorados: 1.

Para superar 85% de branches, mantendo o denominador atual de 1.047, são necessários pelo menos 890 branches cobertos; portanto, faltam 62 branches cobertos.

A verificação configurada do projeto exige 80% de lines e 55% de branches, e passou quando executada sobre esse `test.exec`.

## Decisão

O change está funcionalmente pronto para arquivamento: as 32 tarefas têm implementação e evidência, a validação OpenSpec estrita passou, os testes direcionados passaram, a suíte completa passou em execução diagnóstica sem `clean`, e a cobertura atual supera os limites configurados.

O arquivamento não foi realizado, conforme solicitado. Resta apenas decidir se o bloqueio conhecido do comando combinado `clean test ...` deve ser tratado em uma mudança separada de infraestrutura Gradle antes do archive.

