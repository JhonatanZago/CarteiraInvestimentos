package com.example.carteirainvestimento.domain;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:flyway-validation;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.flyway.enabled=true",
        "spring.flyway.locations=classpath:db/migration",
        "spring.flyway.baseline-on-migrate=false",
        "spring.flyway.clean-disabled=true",
        "spring.flyway.validate-on-migrate=true",
        "spring.jpa.hibernate.ddl-auto=validate"
})
class FlywayMigrationTest {
    @Autowired private JdbcTemplate jdbc;
    @Autowired private Flyway flyway;

    @Test
    void createsAllDomainTablesAndFlywayHistory() {
        List<String> tables = jdbc.queryForList(
                "select upper(table_name) from information_schema.tables where table_schema = 'PUBLIC'",
                String.class);

        assertThat(tables).contains("USUARIO", "REFRESH_TOKEN", "PASSWORD_RESET_TOKEN", "CARTEIRA",
                "ACAO", "CORRETORA", "ATIVO_CARTEIRA", "HISTORICO_COTACAO",
                "MOVIMENTACAO_FINANCEIRA", "VENDA", "PORTFOLIO_SNAPSHOT", "PORTFOLIO_SNAPSHOT_CAMBIO",
                "FLYWAY_SCHEMA_HISTORY");
    }

    @Test
    void preservesCriticalConstraintsAndMoneyPrecision() {
        List<String> constraints = jdbc.queryForList(
                "select constraint_name from information_schema.table_constraints where table_schema = 'PUBLIC'",
                String.class);
        assertThat(constraints).contains("UK_USUARIO_EMAIL", "UK_ACAO_TICKER",
                "UK_ATIVO_CARTEIRA_CARTEIRA_ACAO_CORRETORA", "UK_SNAPSHOT_CAMBIO_MOEDA");

        Map<String, Object> money = jdbc.queryForMap("""
                select numeric_precision, numeric_scale
                from information_schema.columns
                where table_schema = 'PUBLIC' and table_name = 'MOVIMENTACAO_FINANCEIRA'
                  and column_name = 'PRECO_UNITARIO'
                """);
        assertThat(money.get("NUMERIC_PRECISION")).isEqualTo(19);
        assertThat(money.get("NUMERIC_SCALE")).isEqualTo(8);
    }

    @Test
    void reapplyingFlywayDoesNotCreateAnotherVersion() {
        flyway.migrate();
        assertThat(flyway.info().applied()).hasSize(1);
    }
}
