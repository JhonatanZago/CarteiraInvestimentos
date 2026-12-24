package com.example.carteirainvestimento.integration.adapter;

import com.example.carteirainvestimento.config.IntegrationProperties;
import com.example.carteirainvestimento.exception.ExternalIntegrationException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class BrapiCotacaoAdapterTest {

    private MockRestServiceServer server;
    private BrapiCotacaoAdapter adapter;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        adapter = new BrapiCotacaoAdapter(new IntegrationProperties(
                new IntegrationProperties.Brapi("https://brapi.test", "token"), null, null, null, null), builder);
    }

    @Test
    void translatesRateLimitAndIncompleteQuotation() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=PETR4"))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));
        assertThatThrownBy(() -> adapter.buscarCotacao("PETR4"))
                .isInstanceOf(ExternalIntegrationException.class);

        server.reset();
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=PETR4"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"PETR4","data":{"longName":"Petrobras","currency":"BRL",
                        "regularMarketPrice":38.50}}]}
                        """, MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao("PETR4"))
                .isInstanceOf(ExternalIntegrationException.class);
    }

    @Test
    void translatesProviderUnauthorizedResponseWithoutLeakingConfiguredToken() {
        String fakeToken = "fake-brapi-token-for-test";
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        adapter = new BrapiCotacaoAdapter(new IntegrationProperties(
                new IntegrationProperties.Brapi("https://brapi.test", fakeToken), null, null, null, null), builder);
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=PETR4"))
                .andExpect(header("Authorization", "Bearer " + fakeToken))
                .andRespond(withStatus(HttpStatus.UNAUTHORIZED).body("provider rejected fake-brapi-token"));

        assertThatThrownBy(() -> adapter.buscarCotacao("PETR4"))
                .isInstanceOf(ExternalIntegrationException.class)
                .hasMessage("Falha ao consultar a BRAPI")
                .hasMessageNotContaining(fakeToken);
    }

    @Test
    void mapsOnlyHttpsLogoUrlReturnedByBrapi() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=PETR4"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"PETR4","longName":"Petrobras","currency":"BRL",
                        "regularMarketPrice":38.50,"regularMarketTime":"2026-09-04T15:30:00Z",
                        "logourl":"https://cdn.example.com/petr4.png"}]}
                        """, MediaType.APPLICATION_JSON));

        assertThat(adapter.buscarCotacao("PETR4").logoUrl()).isEqualTo("https://cdn.example.com/petr4.png");
    }

    @Test
    void mapsLogoWhenBrapiReturnsItInsideMarketData() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=VALE3"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"VALE3","longName":"Vale S.A.","currency":"BRL",
                        "regularMarketPrice":79.10,"regularMarketTime":"2026-09-04T15:30:00Z",
                        "data":{"longName":"Vale S.A.","currency":"BRL","regularMarketPrice":79.10,
                        "regularMarketTime":"2026-09-04T15:30:00Z","logourl":"https://cdn.example.com/vale3.png"}}]}
                        """, MediaType.APPLICATION_JSON));

        assertThat(adapter.buscarCotacao("VALE3").logoUrl()).isEqualTo("https://cdn.example.com/vale3.png");
    }

    @Test
    void rejectsEmptyResultsAndInvalidCurrency() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=EMPTY"))
                .andRespond(withSuccess("{\"results\":[]}", MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao("EMPTY"))
                .isInstanceOf(com.example.carteirainvestimento.exception.ResourceNotFoundException.class);

        server.reset();
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=BAD"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"BAD","longName":"Bad Asset","currency":"ZZZ",
                        "regularMarketPrice":10,"regularMarketTime":"2026-09-04T15:30:00Z"}]}
                        """, MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao("BAD"))
                .isInstanceOf(ExternalIntegrationException.class);
    }

    @Test
    void usesLegacyQuotationAfterServerFailureAndRejectsIncompleteLegacyPayload() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=PETR4"))
                .andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));
        server.expect(requestTo("https://brapi.test/api/quote/PETR4"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"PETR4","longName":"Petrobras","currency":"BRL",
                        "regularMarketPrice":38.50,"regularMarketTime":"2026-09-04T15:30:00Z",
                        "exchange":"B3","logourl":"http://insecure.example/logo"}]}
                        """, MediaType.APPLICATION_JSON));

        assertThatThrownBy(() -> adapter.buscarCotacao("PETR4"))
                .isInstanceOf(ExternalIntegrationException.class);

        server.reset();
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=VALE3"))
                .andRespond(withStatus(HttpStatus.BAD_GATEWAY));
        server.expect(requestTo("https://brapi.test/api/quote/VALE3"))
                .andRespond(withSuccess("{\"results\":[{\"symbol\":\"VALE3\"}]}", MediaType.APPLICATION_JSON));

        assertThatThrownBy(() -> adapter.buscarCotacao("VALE3"))
                .isInstanceOf(ExternalIntegrationException.class);
    }

    @Test
    void rejectsProviderErrorAndUsesTopLevelQuotationFields() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=ERROR"))
                .andRespond(withSuccess("{\"error\":true}", MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao("ERROR"))
                .isInstanceOf(ExternalIntegrationException.class);

        server.reset();
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=ITUB4"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"ITUB4","longName":"Itau Unibanco","currency":"BRL",
                        "regularMarketPrice":30.10,"regularMarketTime":"2026-09-04T15:30:00Z",
                        "exchangeName":"B3","exchangeMic":"BVMF"}]}
                        """, MediaType.APPLICATION_JSON));

        var quote = adapter.buscarCotacao("ITUB4");
        assertThat(quote.nomeEmpresa()).isEqualTo("Itau Unibanco");
        assertThat(quote.exchange()).isEqualTo("B3");
        assertThat(quote.exchangeMic()).isEqualTo("BVMF");
    }

    @Test
    void mapsValidLegacyQuotationAndRejectsNullOrMissingLegacyPayload() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=LEGACY"))
                .andRespond(withStatus(HttpStatus.BAD_GATEWAY));
        server.expect(requestTo("https://brapi.test/api/quote/LEGACY"))
                .andRespond(withSuccess("{\"results\":[{\"symbol\":\"LEGACY\",\"longName\":\"Legacy Co\",\"currency\":\"USD\","
                        + "\"regularMarketPrice\":12.50,\"regularMarketTime\":\"2026-09-04T15:30:00Z\","
                        + "\"exchangeName\":\"NASDAQ\",\"exchangeMic\":\"XNAS\",\"logourl\":\" HTTPS://cdn.test/logo \"}]}",
                        MediaType.APPLICATION_JSON));

        assertThatThrownBy(() -> adapter.buscarCotacao("LEGACY"))
                .isInstanceOf(ExternalIntegrationException.class);

        server.reset();
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=NULL"))
                .andRespond(withStatus(HttpStatus.BAD_GATEWAY));
        server.expect(requestTo("https://brapi.test/api/quote/NULL"))
                .andRespond(withSuccess("null", MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao("NULL")).isInstanceOf(ExternalIntegrationException.class);
    }

    @Test
    void supportsOnlyBrazilAndRejectsMissingTopLevelQuotationFields() {
        assertThat(adapter.suporta(com.example.carteirainvestimento.enums.Mercado.BRASIL)).isTrue();
        assertThat(adapter.suporta(com.example.carteirainvestimento.enums.Mercado.EUA)).isFalse();
        assertThat(adapter.suporta(null)).isFalse();

        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=MISSING"))
                .andRespond(withSuccess("{" + "\"results\":[{}]}", MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao("MISSING"))
                .isInstanceOf(ExternalIntegrationException.class);
    }

    @Test
    void mapsTopLevelAmericanQuotationAndHandlesEmptyBody() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=AAPL"))
                .andRespond(withSuccess("{\"results\":[{\"symbol\":\"AAPL\",\"longName\":\"Apple\",\"currency\":\"USD\",\"regularMarketPrice\":200,\"regularMarketTime\":\"2026-09-04T15:30:00Z\",\"exchange\":\"NASDAQ\"}]}", MediaType.APPLICATION_JSON));
        var quote = adapter.buscarCotacao("AAPL");
        assertThat(quote.mercado()).isEqualTo(com.example.carteirainvestimento.enums.Mercado.EUA);
        assertThat(quote.listingCountryCode()).isEqualTo("US");
        server.reset();
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=EMPTYBODY"))
                .andRespond(withSuccess("", MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao("EMPTYBODY")).isInstanceOf(ExternalIntegrationException.class);
    }

    @Test
    void fallsBackToExchangeAndRejectsNonHttpsTopLevelLogo() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=FALLBACKS"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"FALLBACKS","longName":"Fallbacks","currency":"BRL",
                        "regularMarketPrice":10,"regularMarketTime":"2026-09-04T15:30:00Z",
                        "exchange":"B3","logourl":"http://insecure.example/logo"}]}
                        """, MediaType.APPLICATION_JSON));

        var quote = adapter.buscarCotacao("FALLBACKS");

        assertThat(quote.exchange()).isEqualTo("B3");
        assertThat(quote.logoUrl()).isNull();
    }

    @Test
    void acceptsQuotationWithoutConfiguredTokenAndTreatsMissingResultsAsNotFound() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        adapter = new BrapiCotacaoAdapter(new IntegrationProperties(
                new IntegrationProperties.Brapi("https://brapi.test", ""), null, null, null, null), builder);

        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=PETR4"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"PETR4","longName":"Petrobras","currency":"BRL",
                        "regularMarketPrice":38.50,"regularMarketTime":"2026-09-04T15:30:00Z"}]}
                        """, MediaType.APPLICATION_JSON));

        assertThat(adapter.buscarCotacao("PETR4").valor()).isEqualByComparingTo("38.50");

        server.reset();
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=MISSING_RESULTS"))
                .andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao("MISSING_RESULTS"))
                .isInstanceOf(com.example.carteirainvestimento.exception.ResourceNotFoundException.class);
    }

    @Test
    void doesNotUseLegacyEndpointForClientErrorsAndRejectsEmptyProviderBody() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=BAD_REQUEST"))
                .andRespond(withStatus(HttpStatus.BAD_REQUEST));
        assertThatThrownBy(() -> adapter.buscarCotacao("BAD_REQUEST"))
                .isInstanceOf(ExternalIntegrationException.class);

        server.reset();
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=EMPTY_BODY"))
                .andRespond(withSuccess("null", MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao("EMPTY_BODY"))
                .isInstanceOf(ExternalIntegrationException.class);
    }

    @Test
    void rejectsMalformedPrimaryPayloadWithoutCallingLegacyEndpoint() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=MALFORMED"))
                .andRespond(withSuccess("{invalid", MediaType.APPLICATION_JSON));

        assertThatThrownBy(() -> adapter.buscarCotacao("MALFORMED"))
                .isInstanceOf(ExternalIntegrationException.class);
    }

    @Test
    void rejectsEachMissingRequiredQuotationField() {
        String[] cases = {
                "{\"results\":[{\"longName\":\"Asset\",\"currency\":\"BRL\",\"regularMarketPrice\":10,\"regularMarketTime\":\"2026-09-04T15:30:00Z\"}]}",
                "{\"results\":[{\"symbol\":\"ASSET\",\"currency\":\"BRL\",\"regularMarketPrice\":10,\"regularMarketTime\":\"2026-09-04T15:30:00Z\"}]}",
                "{\"results\":[{\"symbol\":\"ASSET\",\"longName\":\"Asset\",\"regularMarketPrice\":10,\"regularMarketTime\":\"2026-09-04T15:30:00Z\"}]}",
                "{\"results\":[{\"symbol\":\"ASSET\",\"longName\":\"Asset\",\"currency\":\"BRL\",\"regularMarketTime\":\"2026-09-04T15:30:00Z\"}]}",
                "{\"results\":[{\"symbol\":\"ASSET\",\"longName\":\"Asset\",\"currency\":\"BRL\",\"regularMarketPrice\":10}]}"
        };
        for (int index = 0; index < cases.length; index++) {
            String ticker = "MISSING_" + index;
            server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=" + ticker))
                    .andRespond(withSuccess(cases[index], MediaType.APPLICATION_JSON));
            assertThatThrownBy(() -> adapter.buscarCotacao(ticker))
                    .isInstanceOf(ExternalIntegrationException.class);
            server.reset();
        }
    }

    @Test
    void translatesMalformedLegacyTimestampAndInvalidLegacyCurrency() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=BAD_TIME"))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));
        server.expect(requestTo("https://brapi.test/api/quote/BAD_TIME"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"BAD_TIME","longName":"Bad Time","currency":"BRL",
                        "regularMarketPrice":10,"regularMarketTime":"not-a-date"}]}
                        """, MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao("BAD_TIME"))
                .isInstanceOf(ExternalIntegrationException.class);

        server.reset();
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=BAD_CURRENCY"))
                .andRespond(withStatus(HttpStatus.SERVICE_UNAVAILABLE));
        server.expect(requestTo("https://brapi.test/api/quote/BAD_CURRENCY"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"BAD_CURRENCY","longName":"Bad Currency","currency":"EUR",
                        "regularMarketPrice":10,"regularMarketTime":"2026-09-04T15:30:00Z"}]}
                        """, MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao("BAD_CURRENCY"))
                .isInstanceOf(ExternalIntegrationException.class);
    }

    @Test
    void mapsCompleteLegacyQuotationWhenPrimaryEndpointIsUnavailable() {
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=LEGACY_OK"))
                .andRespond(withStatus(HttpStatus.BAD_GATEWAY));
        server.expect(requestTo("https://brapi.test/api/quote/LEGACY_OK"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"LEGACY_OK","longName":"Legacy Co","currency":"BRL",
                        "regularMarketPrice":12.50,"regularMarketTime":"2026-09-04T15:30:00Z",
                        "exchange":"B3","exchangeMic":"BVMF"}]}
                        """, MediaType.APPLICATION_JSON));

        var quote = adapter.buscarCotacao("LEGACY_OK");

        assertThat(quote.ticker()).isEqualTo("LEGACY_OK");
        assertThat(quote.mercado()).isEqualTo(com.example.carteirainvestimento.enums.Mercado.BRASIL);
        assertThat(quote.valor()).isEqualByComparingTo("12.50");
        assertThat(quote.exchangeMic()).isEqualTo("BVMF");
    }

    @Test
    void rejectsNullMissingResultsAndMissingLegacyMetadata() {
        assertLegacyFailure("NULL_BODY", "null");
        assertLegacyFailure("NO_RESULTS", "{}");
        assertLegacyFailure("NO_MIC", "{\"results\":[{\"symbol\":\"NO_MIC\",\"longName\":\"No Mic\",\"currency\":\"BRL\",\"regularMarketPrice\":10,\"regularMarketTime\":\"2026-09-04T15:30:00Z\"}]}");
    }

    @Test
    void rejectsMalformedLegacyJson() {
        assertLegacyFailure("BAD_JSON", "{invalid");
    }

    private void assertLegacyFailure(String ticker, String body) {
        server.reset();
        server.expect(requestTo("https://brapi.test/api/v2/stocks/quote?symbols=" + ticker))
                .andRespond(withStatus(HttpStatus.BAD_GATEWAY));
        server.expect(requestTo("https://brapi.test/api/quote/" + ticker))
                .andRespond(withSuccess(body, MediaType.APPLICATION_JSON));
        assertThatThrownBy(() -> adapter.buscarCotacao(ticker))
                .isInstanceOf(ExternalIntegrationException.class);
    }

}
