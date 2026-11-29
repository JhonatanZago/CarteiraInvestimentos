# Validação de integração final — Comando 04.3

## Ambiente

- Spring Boot real: PASS, H2 descartável em arquivo, porta 8082.
- Angular real: PASS, servidor em `http://127.0.0.1:4200`, resposta HTTP 200.
- Banco real/PostgreSQL: não utilizado.
- Tokens e senhas: omitidos dos artefatos.

## HTTP real

| Cenário | Resultado |
|---|---|
| Cadastro USER | PASS — 201 |
| Login válido | PASS — 200 |
| Login inválido | PASS — 400 |
| `/auth/me` autenticado | PASS — 200 |
| Consulta sem token | PASS — 401 |
| USER lista corretoras | PASS — 200 |
| USER acessa administração | PASS — 403 |
| USER tenta cadastrar corretora | PASS — 403 |
| ADMIN lista usuários | PASS — 200 |
| ADMIN lista corretoras | PASS — 200 |
| ADMIN envia CNPJ inválido | PASS — 400, sem chamada externa válida |
| ADMIN altera senha | PASS — 204 |
| Login com senha antiga | PASS — 400 |
| Login com senha nova | PASS — 200 |
| Logout | PASS — 204 |
| Criar carteira própria | PASS — 201 |
| Listar carteira própria | PASS — 200 |
| USER consulta carteira própria | PASS — 200 |
| ADMIN consulta carteira de USER | PASS — 404, ownership preservado |

Evidências sanitizadas: `.ci-local-reports/master-04.3/http/results.txt` e
`.ci-local-reports/master-04.3/financial/results.txt`.

## Atualização 04.3.1

A validação financeira E2E adicional ficou BLOCKED antes da execução do
backend: bloqueio de lock/permissão do wrapper, falha de
`native-platform.dll` na distribuição Gradle local e limite de tamanho do
classpath na tentativa Java direta. Compras repetidas, preço médio, vendas,
resultado, histórico e dashboard permanecem pendentes. Nenhuma regra
financeira foi alterada.

## Atualização 04.3.2

A validação via JAR ficou BLOCKED porque não há `build/libs/` nem JAR
executável Spring Boot atual no workspace. Java 21 está disponível, mas a
geração de `bootJar` depende do Gradle já bloqueado por ambiente. Nenhum
fluxo financeiro adicional foi declarado como PASS.

## Atualização 04.3.3

## Atualização 07

As três collections Postman foram conferidas como JSON válido, mas não foram
executadas porque Newman/Postman CLI não estão disponíveis. Os resultados HTTP
anteriores permanecem separados de uma execução Postman efetiva.

A revalidação empresarial interna está coberta por fixtures e testes do
`CorretoraRegistrationService`; a chamada real anterior retornou 502 e segue
classificada como dependência externa não aprovada.

O JAR executável atual foi iniciado diretamente com Java 21 em H2 descartável.
As compras repetidas, o preço médio, as três vendas, o histórico, o resultado
realizado e o dashboard foram validados por HTTP real. O resultado realizado
foi 175,00 sobre 675,00 recebidos, com posição final zerada.

A administração também foi validada. A revalidação empresarial retornou 502
por depender do provedor externo e não foi declarada como sucesso. PostgreSQL
continua BLOCKED pelo Docker e a collection Postman não foi executada.

## Pendências

Compras, compras repetidas, preço médio, vendas e histórico não foram
declarados como end-to-end aprovados: exigem ativo/corretora/cotação
controlados, e não foi feita chamada externa nem criado mock de produção.
Automação visual de navegador, tema e responsividade permanecem PENDING;
foram preservados os 74 testes Angular e o build PASS anteriores.

Postman/Newman não foi executado. A validação realizada foi HTTP real via
PowerShell contra o backend local, não execução da collection.

