package com.example.carteirainvestimento.config;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AuthPropertiesTest {
    @Test void appliesDefaultsAndTrimsConfiguredValues() {
        var p = new AuthProperties(null, "  issuer ", false, " strict ", " /auth ");
        assertThat(p.jwtSecret()).isEmpty();
        assertThat(p.jwtIssuer()).isEqualTo("issuer");
        assertThat(p.refreshCookieSameSite()).isEqualTo("strict");
        assertThat(p.refreshCookiePath()).isEqualTo("/auth");
    }
    @Test void appliesConvenienceConstructorDefaults() {
        var p = new AuthProperties("secret", true, null, null);
        assertThat(p.jwtIssuer()).isEqualTo("carteira-investimento");
        assertThat(p.refreshCookieSameSite()).isEqualTo("Lax");
        assertThat(p.refreshCookiePath()).isEqualTo("/api/v1/auth");
    }
    @Test void acceptsAllSupportedSameSiteValues() {
        assertThat(new AuthProperties("s", true, "Lax", "/x").refreshCookieSameSite()).isEqualTo("Lax");
        assertThat(new AuthProperties("s", true, "Strict", "/x").refreshCookieSameSite()).isEqualTo("Strict");
        assertThat(new AuthProperties("s", true, "None", "/x").refreshCookieSameSite()).isEqualTo("None");
    }
    @Test void rejectsInvalidCookieConfiguration() {
        assertThatThrownBy(() -> new AuthProperties("s", true, "Other", "/x"))
                .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> new AuthProperties("s", true, "Lax", "x"))
                .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> new AuthProperties("s", false, "None", "/x"))
                .isInstanceOf(IllegalStateException.class);
    }
}
