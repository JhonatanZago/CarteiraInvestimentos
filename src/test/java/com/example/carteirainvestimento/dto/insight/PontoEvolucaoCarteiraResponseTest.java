package com.example.carteirainvestimento.dto.insight;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class PontoEvolucaoCarteiraResponseTest {
    @Test void calculatesDerivedAmountsAndReturn() {
        var p = new PontoEvolucaoCarteiraResponse(OffsetDateTime.now(), new BigDecimal("100"),
                new BigDecimal("110"), DisponibilidadeInsight.AVAILABLE);
        assertThat(p.resultAmount()).isEqualByComparingTo("10");
        assertThat(p.returnPercentage()).isEqualByComparingTo("10.000000");
        assertThat(p.timestamp()).isEqualTo(p.referenciaEm());
    }
    @Test void leavesDerivedValuesNullWhenAmountsAreMissingOrInvestedIsZero() {
        var missingCurrent = new PontoEvolucaoCarteiraResponse(OffsetDateTime.now(), new BigDecimal("100"), null, null);
        var missingInvested = new PontoEvolucaoCarteiraResponse(OffsetDateTime.now(), null, new BigDecimal("100"), null);
        var zero = new PontoEvolucaoCarteiraResponse(OffsetDateTime.now(), BigDecimal.ZERO, BigDecimal.ONE, null);
        assertThat(missingCurrent.resultAmount()).isNull();
        assertThat(missingCurrent.returnPercentage()).isNull();
        assertThat(missingInvested.resultAmount()).isNull();
        assertThat(zero.returnPercentage()).isNull();
    }
}
