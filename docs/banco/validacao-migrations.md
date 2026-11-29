# Validacao das migrations

## Execucao realizada

Teste focado:

```text
.\gradlew.bat --no-daemon test --tests "com.example.carteirainvestimento.domain.FlywayMigrationTest" --console=plain
```

Resultado: PASS, 3 testes aprovados.

O teste comprovou em H2 descartavel:

- criacao das 12 tabelas de dominio e `FLYWAY_SCHEMA_HISTORY`;
- constraints criticas e precisao `NUMERIC(19,8)` do preco unitario;
- reexecucao de `flyway.migrate()` sem criar uma segunda versao aplicada;
- inicializacao do Hibernate com `ddl-auto=validate`.

## Regressao

Comando executado com Gradle 9.5.1, Java 21 e cache local de validacao:

```text
.\gradlew.bat --no-daemon --max-workers=1 test jacocoTestReport jacocoTestCoverageVerification --console=plain
```

Resultado: PASS, build concluido. A execucao serial foi necessaria porque a
primeira tentativa com workers padrao apresentou falhas massivas de contexto e
arquivos de resultado ausentes; o teste H2Console isolado passou e a repeticao
serial passou integralmente. Esse comportamento deve ser investigado como
questao de paralelismo/infraestrutura antes de usar a configuracao paralela em
CI.

As contagens e percentuais finais devem ser lidos dos XMLs gerados no build,
nao inferidos deste documento. O portao JaCoCo foi aprovado nesta execucao.

Na mesma execucao, os XMLs registraram 244 testes, 0 falhas, 0 erros e 1
ignorado. O JaCoCo registrou 1.431/1.609 linhas (88,94%) e 736/1.051 ramos
(70,03%).

## PostgreSQL

Docker esta instalado, mas o daemon nao estava acessivel (`permission denied`
no named pipe do Docker). Nao ha Testcontainers configurado no projeto e
nenhuma instancia PostgreSQL descartavel autorizada foi usada. Resultado:
`BLOCKED` para a validacao PostgreSQL; nao houve simulacao de aprovacao.

## Atualizacao — Comando 06

## Atualizacao — Comando 06.1

O XML atual do `PostgreSqlSmokeTest` foi preservado em
`.ci-local-reports/etapa-06/postgresql/`. A execução confirma `tests=1`,
`failures=0`, `errors=0` e `skipped=0`, com timestamp
`2026-11-26T23:25:11.914Z`. A task OpenSpec administrativa 2.3 foi marcada
concluída; a change passou a 15/15 tasks.

O Docker Desktop foi acessado fora do sandbox e foi criado um PostgreSQL 16.15
descartável sem tocar nos containers existentes. O JAR atual foi executado em
Java 21 na mesma rede interna. Flyway validou e aplicou a V1 em banco vazio;
Hibernate validate iniciou com PostgreSQLDialect. Na segunda inicialização,
Flyway informou que o schema estava na versão 1 e não havia migration a
executar. O histórico registrou uma única migration bem-sucedida.

O `PostgreSqlSmokeTest` foi executado sem skip, mas falhou porque o processo
Windows não alcançou o IP interno Docker (`SocketTimeoutException`). A task
OpenSpec 2.3 permanece pendente; não há aprovação artificial do smoke test.

## Comparacao de schemas

H2 Flyway + Hibernate `validate`: PASS. A equivalencia estrutural completa
entre H2 e PostgreSQL permanece pendente, incluindo tipos, identidade,
precisao, indices e constraints especificos do PostgreSQL.

## Ativacao futura

Antes de ativar Flyway em banco existente, exigir backup verificavel,
comparacao do schema real com V1, plano de restauracao, janela de mudanca e
autorizacao explicita. `baseline-on-migrate` deve permanecer desabilitado até
essa compatibilidade ser comprovada.

## Atualizacao — Comando 04.2

O Docker Client esta instalado, mas `docker version`, `docker info` e
`docker ps` nao conseguiram acessar o daemon: `permission denied` no pipe
`docker_engine`. Nenhum conteiner PostgreSQL foi iniciado e nenhum banco real
foi acessado.

Resultado: H2/Flyway PASS preservado; PostgreSQL e Hibernate validate em
PostgreSQL BLOCKED. A task OpenSpec 2.3 permanece pendente ate a execucao do
`PostgreSqlSmokeTest` sem skip.
