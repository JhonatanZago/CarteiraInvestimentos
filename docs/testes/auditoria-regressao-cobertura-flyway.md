# Auditoria da regressao de cobertura apos Flyway

## Escopo e ambiente

Esta auditoria comparou a configuracao do Gradle/JaCoCo, os perfis Spring e o
teste `FlywayMigrationTest`. Nenhum codigo de producao, migration, JWT, RBAC,
regra financeira ou frontend foi alterado.

Comandos controlados solicitados:

```powershell
.\gradlew.bat clean test jacocoTestReport jacocoTestCoverageVerification --no-daemon --no-parallel --max-workers=1 --console=plain
```

Cache principal: `.gradle-user-home-validation`.

## Resultado das execucoes limpas

| Execucao | Resultado | Evidencia |
|---|---|---|
| 1 | BLOCKED | `AccessDeniedException` ao ler `h2-2.4.240.jar` durante `compileJava` |
| 2 | BLOCKED | Mesmo `AccessDeniedException`, sem processo Java/Gradle concorrente |

As duas execucoes falharam antes de `test`, `jacocoTestReport` e
`jacocoTestCoverageVerification`. Nao houve relatorio novo para comparar e
nenhum cache foi apagado, copiado manualmente ou teve permissao alterada.

O arquivo e legivel diretamente pelo PowerShell e suas ACLs permitem leitura;
o bloqueio ocorre especificamente no acesso do processo Gradle ao artefato do
cache. Isso caracteriza bloqueio de infraestrutura/cache, nao falha de teste
ou regressao comprovada do Flyway.

Um cache alternativo tambem foi testado apenas para diagnostico, mas nao tinha
todos os artefatos Flyway e encontrou resolucao HTTPS bloqueada. Ele nao foi
usado para declarar sucesso.

## Ultima linha de base executada com sucesso

Antes das execucoes `clean`, a ultima validacao serial bem-sucedida foi:

```powershell
.\gradlew.bat --no-daemon --max-workers=1 test jacocoTestReport jacocoTestCoverageVerification --console=plain
```

Resultado registrado:

- 244 testes;
- 0 falhas;
- 0 erros;
- 1 ignorado;
- Instructions: 10.191/11.719 = 86,96%;
- Lines: 1.431/1.609 = 88,94%;
- Branches: 736/1.051 = 70,03%;
- JaCoCo: PASS.

Essa e a linha de base operacional disponivel apos Flyway, mas nao substitui
as duas execucoes limpas que ficaram bloqueadas.

## Auditoria da configuracao

O `build.gradle` usa JaCoCo 0.8.14, gera HTML, XML e CSV, e nao declara filtros
ou exclusoes de classes. A verificacao exige 80% de linhas e 55% de ramos.
O `.exec` e gerado em `build/jacoco/test.exec`; nao ha tarefa customizada que
mescle ou descarte execucoes.

A tarefa `test` fixa o perfil `test`. O Flyway fica desabilitado na
configuracao base (`spring.flyway.enabled=false`). O `FlywayMigrationTest`
habilita-o apenas no proprio contexto, apontando para H2 em memoria isolado,
com `ddl-auto=validate`, `baseline-on-migrate=false` e `clean-disabled=true`.

Nao foi encontrada configuracao de `maxParallelForks`, `forkEvery` ou filtro de
JaCoCo que explique a perda de cobertura. A execucao serial bem-sucedida
anterior indica que a coleta funciona quando o ambiente permite carregar as
dependencias.

## Flyway e isolamento

- V1 foi executada somente no H2 descartavel do teste dedicado.
- Hibernate `validate` passou no contexto Flyway isolado.
- Perfis existentes continuam com Flyway desabilitado.
- Nenhum banco real foi acessado.
- Nenhum baseline ou operacao destrutiva foi executado.
- A falha paralela observada anteriormente e tratada como risco de
  infraestrutura; a execucao serial foi aprovada.

## Causa da reducao historica

Nao foi possivel comprovar a causa dos 10 pontos de linhas e 10 de ramos,
porque os XMLs anteriores nao estao disponiveis neste ambiente e as duas
execucoes limpas desta auditoria foram bloqueadas antes da instrumentacao.

Tambem nao ha evidencia de que a migration tenha removido cobertura. A
alteracao adiciona um contexto de teste e dependencias, mas nao altera a
configuracao de coleta nem exclui classes. A diferenca pode resultar de
relatorios gerados em revisoes/condicoes diferentes ou de instabilidade de
execucao, mas isso permanece inferencia, nao conclusao.

## Meta acima de 85%

Com 1.051 ramos totais, superar 85% exige pelo menos 895 ramos cobertos.
Partindo de 736, faltam 159 ramos cobertos, assumindo denominador constante.

Instructions ja estao acima de 85% na linha de base operacional: 86,96%.

## Bloqueios e proxima acao

1. Corrigir o acesso do Gradle ao cache `validation` ou obter autorizacao para
   usar um cache/rede funcional; nao apagar ou editar artefatos manualmente.
2. Reexecutar duas vezes o comando `clean` exatamente nas mesmas condicoes.
3. Preservar os dois XMLs e comparar contadores por classe.
4. So depois priorizar testes para os maiores deficits de branches.

Nenhuma alteracao de configuracao e proposta nesta etapa, pois a causa
comprovada atual e o bloqueio de infraestrutura, nao um erro de JaCoCo.
