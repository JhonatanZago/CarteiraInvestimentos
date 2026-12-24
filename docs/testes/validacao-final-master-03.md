# Validação final — Comando Mestre 03

## Status

| Etapa | Status | Evidência | Pendência |
|---|---|---|---|
| Angular | PASS | `master-03/frontend-test.log`, `frontend-build.log` | Warnings de budget preexistentes |
| Backend administrativo | PASS direcionado | saída da execução direcionada realizada nesta sequência | Suíte global bloqueada pelo reporter |
| Segurança administrativa | PASS direcionado | testes de controller/security preservados | Integração real não executada |
| H2/Flyway | PASS | `master-03/backend/flyway-h2.log` | PostgreSQL indisponível |
| PostgreSQL | BLOCKED | `PostgreSqlSmokeTest` exige `smoke.db.url`; Docker ausente | Executar em ambiente descartável |
| JaCoCo | BLOCKED para 85% de branches | `master-03/jacoco/jacocoTestReport.xml` | 884/1.057; meta 0,8501 exige 899 |
| Postman | BLOCKED execução | coleções JSON validadas | Newman/backend disponível |
| OpenSpec | PASS strict | saída strict preservada nesta rodada | 3 tasks ainda pendentes |

## Cobertura íntegra preservada

A última rodada completa sem falhas contém 324 testes, 0 falhas, 0 erros e 1 ignorado: instructions 11.190/11.799 (94,84%), branches 884/1.057 (83,63%) e lines 1.550/1.625 (95,38%). Não foi usado o relatório parcial da rodada que falhou.

## Reporter Gradle

A compilação forçada final passou. A suíte completa voltou a falhar somente no fechamento do reporter binário, com `NoSuchFileException` para `build/test-results/test/binary/in-progress-results-generic.bin`. O log completo está em `master-03/backend/final-full.log`; a evidência anterior íntegra está em `master-03/backend/full-final-2.log` e nos relatórios JaCoCo copiados.

## Comandos manuais indispensáveis

Para PostgreSQL, fornecer um PostgreSQL descartável e executar:

```powershell
./gradlew.bat test --tests '*PostgreSqlSmokeTest' -Dsmoke.db.url='jdbc:postgresql://localhost:5432/carteira' -Dsmoke.db.username='...' -Dsmoke.db.password='...' -Dsmoke.db.driver='org.postgresql.Driver' --no-daemon --no-parallel --max-workers=1
```

Para Postman, executar a coleção `docs/api/carteira-investimento-admin.postman_collection.json` com um ambiente que forneça `password`, tokens e uma API de teste; nenhum segredo deve ser salvo na coleção.

