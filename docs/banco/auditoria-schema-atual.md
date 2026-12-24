# Auditoria do schema atual

Data: 2026-11-24.

## Linha de base

O estado funcional informado e confirmado antes da mudanca e:

- 241 testes.
- 0 falhas e 0 erros.
- 1 teste ignorado (`PostgreSqlSmokeTest`).
- JaCoCo: 89,56% de linhas e 70,98% de ramos.
- JWT, RBAC, ownership e dois ciclos RED -> GREEN legitimos documentados.

Esta auditoria e somente leitura. Nenhuma entidade, configuracao ou banco foi
alterado.

## Configuracao por ambiente

| Ambiente | Banco/configuracao | `ddl-auto` | Observacao |
|---|---|---|---|
| Padrao/dev | H2 em memoria `carteira-investimentos`, modo PostgreSQL | `update` por `JPA_DDL_AUTO` | `application.properties` seleciona perfil `dev` por padrao |
| Local | Herda datasource; console H2 controlado por `H2_CONSOLE_ENABLED` | Herda dev | Console somente para perfil local |
| Teste | H2 em memoria `carteira-investimentos-test`, modo PostgreSQL | `create-drop` | Definido em `application-test.properties` e reforcado por testes |
| PostgreSQL smoke | URL, usuario, senha e driver via propriedades Gradle | Conforme ambiente | `PostgreSqlSmokeTest` so habilita com `smoke.db.url` |
| Producao | Nao existe perfil de producao dedicado no repositorio | Nao comprovado | Requer decisao antes de introduzir Flyway |

Dependencias atuais: H2 e PostgreSQL sao `runtimeOnly`; JPA/Hibernate e o
gerador atual do schema. Nao ha dependencia Flyway, Liquibase ou outra
ferramenta de migration. Nao foram encontrados `schema.sql`, `data.sql` ou
arquivos em `src/main/resources/db/migration`.

As credenciais sao referenciadas por variaveis (`DB_*` e propriedades de
smoke); nenhum valor foi reproduzido neste documento.

## Inventario de entidades e tabelas

O nome da tabela abaixo vem da anotacao JPA. Colunas seguem a estrategia de
nomenclatura snake_case observada nos testes SQL e no naming padrao do
Hibernate.

| Entidade/tabela | Chave e relacionamentos | Constraints/indices | Campos financeiros ou sensiveis |
|---|---|---|---|
| `Usuario` / `usuario` | `id` identity | email unico (`uk_usuario_email` e coluna unica) | senha, perfil, ativo, timestamps obrigatorios |
| `RefreshToken` / `refresh_token` | `id` identity; `usuario_id` obrigatorio | `token_hash` unico e indice `ix_refresh_token_hash` | hash, expiracao, usado |
| `PasswordResetToken` / `password_reset_token` | `id` identity; `usuario_id` obrigatorio | `token_hash` unico e indice `ix_password_reset_hash` | hash, expiracao, usado |
| `Carteira` / `carteira` | `id` identity; `usuario_id` opcional | sem unique explicito | data de criacao obrigatoria; ownership |
| `Acao` / `acao` | `id` identity | ticker unico (`uk_acao_ticker`) | cotacao `decimal(19,4)`; moeda e mercado |
| `Corretora` / `corretora` | `id` identity | CNPJ unico (`uk_corretora_cnpj`) | status de validacao e datas |
| `AtivoCarteira` / `ativo_carteira` | `carteira_id`, `acao_id`, `corretora_id` obrigatorios | unique composto `uk_ativo_carteira_carteira_acao_corretora` | quantidade `(19,6)`, preco medio `(19,4)`, cambio comprovado |
| `HistoricoCotacao` / `historico_cotacao` | `acao_id` obrigatorio | unique `uk_historico_cotacao_acao_data_hora` | valor `(19,4)`, fonte e timestamps |
| `MovimentacaoFinanceira` / `movimentacao_financeira` | carteira, acao e corretora obrigatorios | indices `idx_movimentacao_carteira_data` e `idx_movimentacao_acao` | moeda, preco `(19,8)`, cambio `(19,8)`, valores original/BRL/custos |
| `Venda` / `venda` | carteira, acao e corretora obrigatorios; `posicao_id` escalar | sem unique explicito | quantidades `(19,6)`, precos/taxas/resultados `(19,8)`, moeda |
| `PortfolioSnapshot` / `portfolio_snapshot` | `carteira_id` obrigatorio | indice `idx_portfolio_snapshot_carteira_data` | totais `(19,4)`, bases `(19,8)`, disponibilidade monetaria |
| `PortfolioSnapshotCambio` / `portfolio_snapshot_cambio` | `snapshot_id` obrigatorio | unique `uk_snapshot_cambio_moeda` | taxa `(19,8)`, moeda original/base, fonte e disponibilidade |

`StatusValidacaoCorretora` e enum, nao uma tabela. Nao foi encontrado um
relacionamento JPA separado para roles: o papel e um enum persistido em
`usuario.perfil`.

## Integridade e riscos

### Integridade referencial

Os relacionamentos `ManyToOne(optional=false)` exigem FKs para carteira, acao,
corretora, usuario e snapshot quando o schema for materializado. A migration
deve preservar a ordem: usuarios e referencias globais antes de carteiras,
posicoes, movimentacoes, vendas e snapshots.

`PortfolioSnapshot` nao usa cascade para apagar carteira; seu historico nao deve
ser removido acidentalmente. `PortfolioSnapshotCambio` usa cascade/orphanRemoval
do snapshot, comportamento que precisa ser reproduzido conscientemente no DDL
e nos testes.

### Integridade financeira

- Valores usam `BigDecimal` e precisao/escala explicitas nas entidades.
- Quantidades usam escala 6; precos e taxas variam entre escala 4 e 8.
- `moeda`, `cambio_para_brl`, `valor_original`, `valor_brl` e metadados de
  fonte/data nao podem ser reduzidos ou convertidos silenciosamente.
- Compras repetidas sao representadas pela posicao unica por carteira/acao/
  corretora e movimentacoes individuais; nao criar unique que impeça novas
  compras do mesmo ativo.
- Vendas referenciam `posicao_id` como Long, nao como FK JPA explicita; isso e
  um risco de integridade que deve ser decidido antes da migration, sem alterar
  o contrato nesta auditoria.

### Riscos de divergencia

1. `ddl-auto=update` pode criar alteracoes incrementais nao versionadas.
2. H2 modo PostgreSQL nao comprova integralmente tipos, indices e FKs do
   PostgreSQL real.
3. A ausencia de migration impede auditoria historica e rollback reproduzivel.
4. Campos de entidades antigas podem existir com defaults diferentes em bancos
   criados em momentos distintos.
5. Ativar `validate` antes de comparar o schema pode quebrar ambientes legados.

## Compatibilidade Flyway

Java 21, Gradle 9.5.1 e Spring Boot 4.0.9 estao definidos no projeto. H2 e
PostgreSQL ja estao disponiveis como drivers. Flyway ainda nao foi instalado,
portanto a versao compativel e o modulo de banco correspondente devem ser
confirmados com o BOM do Spring Boot antes de adicionar a dependencia.

Para H2 e PostgreSQL, a migration deve usar somente tipos e sintaxe suportados
por ambos quando o mesmo conjunto de scripts for compartilhado. Onde isso nao
for possivel, usar migrations especificas por banco apenas com justificativa e
teste separado.

## Testes de schema existentes

- `SchemaGenerationTest` confirma tabelas financeiras principais em H2.
- `UniqueConstraintsTest` confirma unicidades de corretora, acao, historico e
  posicao.
- `MovimentacaoFinanceiraSchemaTest` confirma tipos BigDecimal e metadados
  monetarios.
- `PostgreSqlSmokeTest` verifica PostgreSQL real, mas fica ignorado sem
  `smoke.db.url`.

Esses testes sao uma linha de base, nao uma prova de equivalencia completa entre
H2 e PostgreSQL.

## Conclusao da auditoria

O projeto possui um schema JPA funcional, mas nao possui historico versionado.
A introducao segura exige primeiro capturar e revisar o DDL efetivamente gerado
em H2 e PostgreSQL, comparar os dois schemas e aprovar uma estrategia de
baseline. Nenhum SQL deve ser criado ou aplicado antes dessa comparacao.
