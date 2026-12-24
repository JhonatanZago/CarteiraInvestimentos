# Relatório final do projeto

Data da consolidação: 26/11/2026.

## Resultado executivo

Atualização Etapa 09: a suíte global final passou com 358 testes, 0 falhas, 0 erros e 1 ignorado. JaCoCo registrou Instructions 95,364%, Branches 87,228% (922/1.057) e Lines 95,5692%; o gate mínimo de Branches 0,87 também passou.

Atualização do Comando 04.1: a suíte global e o quality gate JaCoCo foram executados com sucesso; permanecem pendentes somente PostgreSQL descartável e execução efetiva via Postman/Newman.

O sistema está funcionalmente preparado para entrega. A suíte global e o JaCoCo foram aprovados; permanecem pendentes somente PostgreSQL descartável e execução efetiva via Postman/Newman.

## Arquitetura e tecnologias — PASS

- Backend em Spring Boot, Java 21, REST, JPA, validação, JWT/RBAC e adapters para integrações externas.
- Frontend Angular/TypeScript com guards, interceptor JWT, temas e rotas administrativas.
- H2 para desenvolvimento/testes; PostgreSQL configurável para persistência.
- Flyway com migration `V1__schema_atual.sql`.

## Testes

| Item | Status | Evidência |
|---|---|---|
| Compilação Java | PASS | `compileJava` e `compileTestJava` aprovados com Java 21 |
| Testes administrativos direcionados | PASS | RBAC, ownership, corretoras, usuários, senha e exceções |
| Flyway/H2 | PASS | `FlywayMigrationTest` aprovado |
| Suíte backend completa | PASS | 337 testes, 0 falhas, 0 erros e 1 ignorado; execução serial concluída com `BUILD SUCCESSFUL` |
| Angular | PASS | 19 arquivos e 74 testes aprovados |
| Build Angular | PASS | Bundle gerado; apenas warnings de budget |

## JaCoCo

XML global preservado em `.ci-local-reports/master-04.1/jacoco/jacocoTestReport.xml`, SHA-256 `6F7211F9787DB6723D152DFE5D1A063ABEA77284EADBF93A42FFD25EF07CB85D`.

| Métrica | Cobertas | Total | Resultado |
|---|---:|---:|---|
| Instructions | 11.218 | 11.799 | 95,0759% — PASS |
| Branches | 899 | 1.057 | 85,0520% — PASS |
| Lines | 1.553 | 1.625 | 95,5692% — PASS |

O XML é parseável e foi gerado na mesma execução global que concluiu `jacocoTestReport` e `jacocoTestCoverageVerification`. O denominador permaneceu 1.057 branches; foram cobertos 15 branches adicionais em relação à linha de base de 884/1.057. HTML, XML e CSV foram preservados em `.ci-local-reports/master-04.1/jacoco/`.

## Segurança — PASS nos testes disponíveis

Os testes cobrem JWT, 401, 403, consulta USER, operações ADMIN, isolamento de carteiras, último ADMIN ativo, refresh token, logout, revogação e proteção de vínculos financeiros.

## Integração HTTP — PASS parcial

Backend iniciado isoladamente em H2 com chave JWT efêmera de processo. Fluxos confirmados: requisição anônima `401`, consulta de corretoras por USER `200` e mutação administrativa por USER `403`. Fluxo completo Angular/Spring não foi executado end-to-end.

## Flyway/PostgreSQL

- H2/Flyway: PASS.
- PostgreSQL descartável: BLOCKED; Docker não possui daemon acessível neste ambiente.
- Nenhum banco real foi acessado.

## Postman

`docs/api/carteira-investimento-admin.postman_collection.json` está estruturalmente válido e contém JWT, RBAC, usuários, corretoras, revalidação, 401, 403 e isolamento. Newman/Postman executável não está disponível; a validação HTTP equivalente foi executada separadamente.

## Arquivos modificados nesta consolidação

- `docs/entrega/relatorio-final-projeto.md`
- `.ci-local-reports/master-04/status.md`
- `.ci-local-reports/master-04.1/jacoco/` (XML, CSV e HTML da execução aprovada)

As alterações funcionais e testes administrativos feitos nos comandos anteriores permanecem preservados; nenhuma regra financeira, dependência ou change multimoeda foi alterada nesta etapa.

No Comando 04.1 não foram adicionados testes nem código de produção: a linha de base já continha a cobertura suficiente, e a execução global confirmou o gate sem mudança artificial no denominador.

## OpenSpec

- `audit-and-stabilize-investment-platform`: strict PASS.
- `implement-administrative-broker-management`: strict PASS.
- Change administrativa: 12/15 tasks concluídas.
- Tasks restantes: 2.3, 3.2 e 3.3.
- Nenhuma change foi arquivada.

## Evidências acadêmicas

Foram consolidadas apenas as evidências locais efetivamente disponíveis nos relatórios dos comandos anteriores e nos artefatos do projeto. Não foi afirmada conformidade adicional com materiais das aulas 13, 14 e 15 que não estivessem presentes ou verificáveis no workspace.

## Execução local

```powershell
# Backend
$env:AUTH_JWT_SECRET = 'defina-uma-chave-local-segura-com-pelo-menos-32-caracteres'
.\gradlew.bat bootRun

# Frontend
Set-Location frontend
npm install
npm test -- --watch=false
npm run build
```

Para validação final do backend, executar com nenhum processo Gradle/Java concorrente:

```powershell
.\gradlew.bat test jacocoTestReport jacocoTestCoverageVerification --no-daemon --no-parallel --max-workers=1 --stacktrace
```

## Pendências obrigatórias

1. Obter uma execução global Gradle com reporter íntegro.
2. Confirmar Branches acima de 85% e executar o quality gate final.
3. Executar smoke PostgreSQL em Docker disponível.
4. Executar a collection via Postman/Newman, se a ferramenta estiver disponível.

O projeto não deve ser declarado integralmente aprovado enquanto as pendências acima permanecerem sem evidência.

## Atualizacao 04.2

JaCoCo e quality gate foram aprovados no Comando 03.4: 337 testes, 0 falhas,
0 erros, 1 ignorado, Instructions 95,08%, Branches 85,05% e Lines 95,57%.

A validacao PostgreSQL/Flyway permanece BLOCKED porque o Docker Client esta
instalado, mas o daemon nao aceita conexao no pipe `docker_engine`. Nenhum
banco real ou volume existente foi acessado. A change administrativa esta em
14/15 tasks; somente a task de smoke PostgreSQL permanece pendente.

## Atualizacao 04.3

## Atualizacao 04.3.1

## Atualizacao 04.3.2

## Atualizacao 04.3.3

## Atualizacao 04.4

## Atualizacao 06

## Atualizacao 06.1

## Atualizacao 07

## Atualizacao 08

Encerramento técnico para entrega acadêmica. Foram preservados os resultados
de backend, Angular, JaCoCo, quality gate, JAR, H2, PostgreSQL 16.15, Flyway,
Hibernate validate, validação financeira HTTP e OpenSpec 47/47.

Foram criados `docs/entrega/roteiro-apresentacao.md`,
`docs/entrega/guia-execucao.md` e `docs/entrega/checklist-entrega-final.md`.
O README foi complementado com resultados, execução via JAR e referências aos
guias. Postman/Newman e validação real do provedor BrasilAPI permanecem
PENDING, sem serem apresentados como aprovados.

As três collections Postman foram validadas estruturalmente, mas não houve
execução efetiva por ausência de Newman/Postman CLI. Os contratos HTTP
PowerShell anteriores não foram apresentados como execução Postman.

A integração empresarial interna possui fixtures e testes para sucesso,
indisponibilidade, CNPJ inválido, empresa inativa e preservação de identidade.
A chamada real anterior ao BrasilAPI retornou 502 e permanece pendente como
validação externa.

O XML atual do `PostgreSqlSmokeTest` foi preservado em
`.ci-local-reports/etapa-06/postgresql/` e confirma `tests=1`, `failures=0`,
`errors=0` e `skipped=0`, com timestamp `2026-11-26T23:25:11.914Z`.
Com isso, a task administrativa 2.3 foi concluída e a change administrativa
passou a 15/15 tasks. As duas changes avaliadas totalizam 47/47 tasks.

PostgreSQL 16.15 foi validado em container descartável com o JAR atual em
Java 21. Flyway aplicou V1, criou `flyway_schema_history`, Hibernate validate
iniciou com PostgreSQLDialect e a segunda inicialização não reaplicou a
migration. O `PostgreSqlSmokeTest` foi executado sem skip, mas falhou por
timeout de conectividade do processo Windows ao IP interno Docker. A task
administrativa 2.3 permanece pendente.

Encerramento técnico consolidado. Foram preservados 337 testes backend, 74
testes Angular, JaCoCo acima de 85% nas três métricas, quality gate PASS e o
JAR executável validado com Java 21/H2 descartável.

A validação HTTP comprovou compras repetidas, preço médio 25, três vendas,
total bruto 675 e resultado realizado 175. PostgreSQL permanece BLOCKED pelo
Docker; a collection Postman não foi executada; a validação visual manual
permanece pendente. O roteiro está em
`docs/entrega/checklist-validacao-manual.md`.

O JAR atual `build/libs/CarteiraInvestimento-0.0.1-SNAPSHOT.jar` foi iniciado
com Java 21 e H2 descartável. Foram comprovados por HTTP real: compras
repetidas, preço médio 25, três vendas, bruto 675, resultado realizado 175,
histórico persistido, posição final zerada, dashboard e validações de erro.
Também foram validados administração de usuários, proteção do último ADMIN,
edição/preservação do CNPJ e exclusões de corretora com e sem vínculo.

A revalidação empresarial retornou 502 por depender de provedor externo e
permanece não aprovada. PostgreSQL segue bloqueado pelo Docker; Newman não
está disponível.

A validacao via JAR ficou BLOCKED: `build/libs/` nao existe e nenhum JAR
executavel Spring Boot atual foi encontrado. Java 21 esta disponivel, mas a
geracao de `bootJar` depende do Gradle bloqueado pelo ambiente. Os fluxos
financeiros permanecem pendentes.

A validacao financeira E2E adicional ficou BLOCKED antes da execucao do
backend: bloqueio de lock/permissao do wrapper, falha de
`native-platform.dll` na distribuicao Gradle local e limite de tamanho do
classpath na tentativa Java direta. Compras repetidas, preco medio, vendas,
lucro/prejuizo, historico e dashboard permanecem pendentes.

Foi executada integracao HTTP real entre Spring Boot e H2 descartavel em
arquivo, com frontend Angular servido localmente. Foram comprovados cadastro,
login, 401, 403, consultas USER, operacoes ADMIN, alteracao de senha, logout,
criacao de carteira propria e isolamento de ownership.

Compras, vendas e execucao visual automatizada nao foram declaradas aprovadas
por dependerem de cotacoes/ativos controlados e ferramenta de navegador não
disponível. Postman/Newman também não foi executado.
