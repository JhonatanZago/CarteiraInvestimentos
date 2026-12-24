# Plano de implementacao do Flyway

## Escopo e principio de seguranca

Este documento planeja a introducao do Flyway sem executa-la. O objetivo e
substituir a mutacao implicita do schema por migrations auditaveis, preservando
dados, contratos de API, JWT/RBAC e calculos financeiros.

## Estrategias avaliadas

### Estrategia A - migration inicial consolidada

Criar uma migration inicial com o schema completo observado e, depois, uma
migration por alteracao aprovada.

**Vantagens:** ordem simples, baseline claro, menor risco de dependencias
circulares e facil validacao de um banco vazio.

**Riscos:** a migration inicial fica grande e precisa representar fielmente
bancos legados; uma divergencia de coluna, default ou constraint bloqueia a
validacao.

### Estrategia B - migrations por dominio

Separar autenticacao, referencias de mercado, carteiras, movimentacoes e
snapshots em varios scripts.

**Vantagens:** mudancas futuras ficam agrupadas por contexto e podem ser
revisadas por dominio.

**Riscos:** maior complexidade de ordem, FKs entre dominios, ids e defaults;
fica mais facil produzir um schema diferente do Hibernate atual.

### Recomendacao

Adotar a Estrategia A para a primeira versao: uma migration inicial
consolidada, seguida de migrations incrementais pequenas. A divisao por
dominio pode ser usada somente depois, quando cada migration for uma alteracao
independente. Essa escolha reduz o risco de introducao e facilita o baseline de
bancos existentes.

## Estrutura planejada

```text
src/main/resources/db/migration/
  V1__schema_atual.sql
  V2__alteracao_aprovada.sql
```

Nenhum desses arquivos foi criado nesta etapa.

## Plano por ambiente

### Banco vazio

1. Adicionar Flyway na versao compatibilizada com o BOM.
2. Executar `V1` em banco vazio.
3. Iniciar Hibernate com `ddl-auto=validate`.
4. Comparar tabelas, FKs, indices, constraints, tipos e escalas.

### H2 existente

Nao aplicar baseline automaticamente. Fazer backup/export, obter o DDL real,
comparar com `V1` e somente entao escolher baseline ou recriacao controlada em
ambiente descartavel. Dados de teste podem ser recriados; dados de usuario nao.

### PostgreSQL existente

1. Backup completo e teste de restauracao.
2. Inventario de tabelas, colunas, constraints, indices e dados.
3. Validacao de equivalencia com `V1`.
4. Usar `baseline` somente se a equivalencia for comprovada e aprovada.
5. Registrar a versao inicial na tabela de historico do Flyway.
6. Ativar `ddl-auto=validate` depois de uma execucao de leitura e validacao.

`baseline-on-migrate` nao deve ser habilitado automaticamente: ele pode
registrar como valido um schema divergente e esconder perda de controle.

### Testes

O perfil H2 atual deve permanecer isolado durante a transicao. Depois, criar
uma matriz de execucao que rode migrations em banco vazio e valide a aplicacao
com Hibernate. Para PostgreSQL, priorizar Testcontainers, sem depender de um
banco externo permanente. O `PostgreSqlSmokeTest` pode continuar como evidencia
complementar quando `smoke.db.url` estiver configurado.

## Transicao do Hibernate

O estado atual usa `spring.jpa.hibernate.ddl-auto=update` em dev e `create-drop`
em teste. A transicao planejada e:

1. Capturar o schema atual sem alterar o ambiente.
2. Criar e revisar `V1` fora dos bancos existentes.
3. Validar `V1` em banco vazio H2 e PostgreSQL.
4. Executar `ddl-auto=validate` em ambiente de teste dedicado.
5. Migrar dev para `validate` apos corrigir divergencias comprovadas.
6. Definir perfil de producao explicitamente antes de qualquer deploy.

Nao alterar os valores nesta etapa.

## Plano de backup e recuperacao

- Backup antes de qualquer baseline ou migration em banco persistente.
- Restauracao ensaiada em banco separado.
- Checksum e revisao dos scripts antes da aplicacao.
- Janela de mudanca e plano de rollback para cada migration.
- Nunca usar `DROP`, `TRUNCATE` ou `DELETE` como mecanismo de migracao.
- Para alteracoes de coluna monetaria, adicionar primeiro, copiar dados com
  verificacao e somente remover legado em mudanca posterior autorizada.

## Plano de testes

1. Schema vazio: todas as tabelas, FKs, indices e unicidades.
2. Ordem: migrations aplicadas uma unica vez e repeticao idempotente pelo
   controle do Flyway.
3. Hibernate: `ddl-auto=validate` sem divergencias.
4. Reinicializacao: aplicacao inicia com schema ja migrado.
5. Dados: usuario, role, refresh token, carteiras e movimentacoes preservados.
6. Integridade: compras repetidas, posicoes, vendas parciais/totais e historico.
7. Monetario: BRL/USD, BigDecimal, cambio e snapshots.
8. Seguranca: login JWT, usuario inativo, RBAC, ownership e refresh/logout.
9. PostgreSQL: Testcontainers ou smoke configurado, sem segredo no repositorio.

## Criterios de aceitacao

- Nenhuma perda ou conversao de dados comprovada.
- `V1` reproduz o schema aprovado em H2 e PostgreSQL.
- Hibernate `validate` passa nos ambientes suportados.
- Constraints e indices criticos permanecem presentes.
- Suite funcional e de seguranca continua passando.
- JaCoCo nao e reduzido.
- Backup e restauracao foram testados.
- Rollback e divergencias estao documentados.

## Etapas que exigem autorizacao

1. Adicionar a dependencia Flyway.
2. Criar os primeiros scripts SQL.
3. Alterar `ddl-auto`.
4. Executar baseline em banco existente.
5. Conectar a PostgreSQL persistente ou Testcontainers com imagens novas.
6. Aplicar qualquer migration fora de banco descartavel.

Nenhuma dessas etapas foi executada nesta auditoria.

## Estado da validacao 04.2

`V1__schema_atual.sql` permanece inalterada. A validacao PostgreSQL foi
tentada somente verificando o Docker local; o daemon nao estava acessivel no
pipe `docker_engine`, portanto nao houve criacao de banco ou execucao de
smoke test. Nao ha evidencia suficiente para afirmar equivalencia PostgreSQL.

## Atualizacao — Comando 06

## Atualizacao — Comando 06.1

O `PostgreSqlSmokeTest` manual foi confirmado pelo XML atual, sem testes
ignorados, falhas ou erros. O artefato foi preservado em
`.ci-local-reports/etapa-06/postgresql/`; a task 2.3 está concluída.

A validação PostgreSQL foi executada em container descartável PostgreSQL
16.15. O JAR atual aplicou a migration V1 via Flyway, criou o histórico e
iniciou com Hibernate validate. A segunda inicialização não reaplicou a
migration. O PostgreSqlSmokeTest Windows foi executado, mas ficou bloqueado
por timeout de rede até o IP interno Docker; a task 2.3 permanece pendente.

## Atualizacao - implementacao isolada do V1

Na validacao isolada posterior, foram adicionados o starter do Flyway, o
modulo de banco PostgreSQL gerenciado pelo Spring Boot e
`src/main/resources/db/migration/V1__schema_atual.sql`. A configuracao base
mantem `spring.flyway.enabled=false`; a validacao usa um H2 descartavel,
`ddl-auto=validate`, `baseline-on-migrate=false` e `clean-disabled=true`.

Essa etapa nao aplicou migration, baseline ou qualquer operacao destrutiva em
banco existente. A equivalencia completa com PostgreSQL continua pendente.

## Registro de futura change - painel administrativo de corretoras

Fica registrada como proposta complementar, ainda sem implementacao ou change
OpenSpec aprovada:

- somente `ADMIN` podera cadastrar corretoras;
- somente `ADMIN` podera editar corretoras;
- somente `ADMIN` podera excluir corretoras;
- `USER` podera consultar corretoras;
- o painel administrativo sera exclusivo para `ADMIN`;
- a protecao obrigatoria sera aplicada no backend, com guard e controle de
  visibilidade no Angular;
- o ownership financeiro permanecera preservado.

Requisitos complementares a confirmar: ativacao/desativacao de corretoras,
preservacao de corretoras vinculadas ao historico financeiro e auditoria das
operacoes administrativas. Nenhuma dessas funcionalidades foi implementada
nesta etapa.
