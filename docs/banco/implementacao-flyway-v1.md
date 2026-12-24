# Implementacao isolada do Flyway V1

## Escopo

Foi adicionada a infraestrutura inicial para migrations versionadas, sem
aplicar migrations ou baseline em bancos existentes.

## Dependencias

- `org.springframework.boot:spring-boot-starter-flyway`;
- `org.flywaydb:flyway-database-postgresql` como `runtimeOnly`;
- H2 e PostgreSQL ja existentes no projeto foram preservados.

O gerenciamento de dependencias do Spring Boot resolveu o modulo PostgreSQL
para Flyway 11.14.1 durante a validacao local. Nenhuma versao de framework foi
atualizada indiscriminadamente.

## Migration

Arquivo criado: `src/main/resources/db/migration/V1__schema_atual.sql`.

Ele representa as 12 tabelas persistentes atuais: usuarios, acoes, corretoras,
carteiras, tokens de refresh, tokens de recuperacao, ativos de carteira,
historico de cotacoes, movimentacoes, vendas, snapshots e cambio dos
snapshots. Foram incluidos tipos, identidade, nulabilidade, unicidades,
indices e chaves estrangeiras observados no modelo atual.

A migration nao cria unicidade que impeça compras repetidas. A coluna escalar
`venda.posicao_id` nao recebeu FK adicional porque o modelo atual nao declara
essa associacao como relacionamento JPA; isso permanece como risco de
integridade a revisar antes da ativacao definitiva.

## Isolamento e configuracao

O perfil base deixa `spring.flyway.enabled=false`, preservando os perfis atuais.
Foi criado `application-flyway-validation.properties` com Flyway habilitado,
`ddl-auto=validate`, `baseline-on-migrate=false`, `clean-disabled=true` e
validacao de migrations. O teste dedicado tambem fixa um H2 em memoria com
nome exclusivo e descartavel.

Nao foram executados `baseline`, `clean`, `DROP`, `TRUNCATE` ou `DELETE` em
bancos existentes.

## Compatibilidade financeira e de seguranca

Foram preservadas as colunas `NUMERIC` para valores monetarios, quantidades e
taxas, as tabelas de historico e os relacionamentos de ownership. A migration
nao altera JWT, BCrypt, roles, status de usuario, regras financeiras ou
configuracoes BRAPI.

## Limitacoes

A V1 foi validada em H2 isolado. A comparacao integral Hibernate versus DDL em
PostgreSQL ainda nao foi executada. A associacao escalar de vendas e a
equivalencia de nomes de constraints/indices exigem revisao antes de qualquer
uso em banco persistente.

