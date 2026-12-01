package com.example.carteirainvestimento.integration.adapter;

import com.example.carteirainvestimento.config.IntegrationProperties;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class BrapiIncomeAdapterTest {
    private RestClient.Builder builder() {
        var converter = new MappingJackson2HttpMessageConverter(new ObjectMapper()) {
            @Override public boolean canRead(Class<?> clazz, MediaType mediaType) {
                return JsonNode.class.isAssignableFrom(clazz) && super.canRead(clazz, mediaType);
            }
        };
        return RestClient.builder().messageConverters(converters -> converters.add(0, converter));
    }

    private IntegrationProperties properties(String token) {
        return new IntegrationProperties(new IntegrationProperties.Brapi("https://brapi.test", token), null, null, null, null);
    }

    @Test
    void parsesLegacyDividendEventsAndSupportsMissingSymbolWithTickerFallback() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BrapiIncomeAdapter(properties("token"), builder);
        server.expect(requestTo("https://brapi.test/api/quote/PETR4?dividends=true"))
                .andRespond(withSuccess("""
                        {"results":[{"dividendsData":{"cashDividends":[
                          {"rate":1.23,"paymentDate":"2026-09-01T00:00:00Z"},
                          {"rate":0,"paymentDate":"2026-09-02T00:00:00Z"},
                          {"rate":2.00,"paymentDate":"not-a-date"}]}}]}
                        """, MediaType.APPLICATION_JSON));

        var events = adapter.buscarDividendos("PETR4");

        assertThat(events).hasSize(1);
        assertThat(events.getFirst().ticker()).isEqualTo("PETR4");
        assertThat(events.getFirst().valorPorAcao()).isEqualByComparingTo("1.23");
        server.verify();
    }

    @Test
    void usesV2ResponseWhenLegacyHasNoEvents() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BrapiIncomeAdapter(properties("token"), builder);
        server.expect(requestTo("https://brapi.test/api/quote/VALE3?dividends=true"))
                .andRespond(withSuccess("{\"results\":[]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/v2/stocks/dividends?symbols=VALE3"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"VALE3","data":{"cashDividends":[
                          {"rate":0.75,"paymentDate":"2026-09-03T00:00:00Z"}]}}]}
                        """, MediaType.APPLICATION_JSON));

        var events = adapter.buscarDividendos(List.of("VALE3"));

        assertThat(events).containsKey("VALE3");
        assertThat(events.get("VALE3")).hasSize(1);
        assertThat(events.get("VALE3").getFirst().dataPagamento()).isNotNull();
        server.verify();
    }

    @Test
    void fallsBackToLegacyWhenV2ProviderFails() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BrapiIncomeAdapter(properties("token"), builder);
        server.expect(requestTo("https://brapi.test/api/quote/ITUB4?dividends=true"))
                .andRespond(withSuccess("{\"results\":[]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/v2/stocks/dividends?symbols=ITUB4"))
                .andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));
        server.expect(requestTo("https://brapi.test/api/quote/ITUB4?dividends=true"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"ITUB4","dividendsData":{"cashDividends":[
                          {"rate":0.40,"paymentDate":"2026-09-04T00:00:00Z"}]}}]}
                        """, MediaType.APPLICATION_JSON));

        var events = adapter.buscarDividendos("ITUB4");

        assertThat(events).hasSize(1);
        assertThat(events.getFirst().valorPorAcao()).isEqualByComparingTo("0.40");
        server.verify();
    }

    @Test
    void emptyTickerListDoesNotCallProvider() {
        RestClient.Builder builder = builder();
        var server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BrapiIncomeAdapter(properties("token"), builder);

        assertThat(adapter.buscarDividendos(List.of())).isEmpty();
        server.verify();
    }

    @Test
    void handlesEmptyV2AndPartialLegacyFailuresWithoutLosingValidEvents() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BrapiIncomeAdapter(properties(""), builder);
        server.expect(requestTo("https://brapi.test/api/quote/A?dividends=true"))
                .andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));
        server.expect(requestTo("https://brapi.test/api/quote/B?dividends=true"))
                .andRespond(withSuccess("{" + "\"results\":[{" + "\"symbol\":\"B\",\"dividendsData\":{\"cashDividends\":[{" +
                        "\"rate\":1,\"paymentDate\":\"2026-09-01T00:00:00Z\"}]}}]}", MediaType.APPLICATION_JSON));
        var result = adapter.buscarDividendos(List.of("A", "B"));
        assertThat(result).containsKey("B").doesNotContainKey("A");
        assertThat(result.get("B")).hasSize(1);

        server.reset();
        server.expect(requestTo("https://brapi.test/api/quote/NONE?dividends=true"))
                .andRespond(withSuccess("{" + "\"results\":[]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/v2/stocks/dividends?symbols=NONE"))
                .andRespond(withSuccess("{" + "\"results\":[]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/quote/NONE?dividends=true"))
                .andRespond(withSuccess("{" + "\"results\":[{" + "\"dividendsData\":{\"cashDividends\":[{" +
                        "\"rate\":2,\"paymentDate\":\"2026-09-02T00:00:00Z\"}]}}]}", MediaType.APPLICATION_JSON));
        assertThat(adapter.buscarDividendos(List.of("NONE")).get("NONE")).hasSize(1);
    }

    @Test
    void ignoresInvalidDividendItemsAndMalformedPayloads() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BrapiIncomeAdapter(properties("token"), builder);
        server.expect(requestTo("https://brapi.test/api/quote/X?dividends=true"))
                .andRespond(withSuccess("{" + "\"results\":[{" + "\"dividendsData\":{\"cashDividends\":[{" +
                        "\"rate\":-1,\"paymentDate\":\"2026-09-01\"},{\"rate\":1,\"paymentDate\":null}]}}]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/v2/stocks/dividends?symbols=X"))
                .andRespond(withSuccess("{\"results\":[{\"symbol\":\"X\",\"data\":{\"cashDividends\":[{\"rate\":-1,\"paymentDate\":\"2026-09-01\"}]}}]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/quote/X?dividends=true"))
                .andRespond(withSuccess("{\"results\":[]}", MediaType.APPLICATION_JSON));
        assertThat(adapter.buscarDividendos("X")).isEmpty();
    }

    @Test
    void queriesV2WithoutAuthorizationWhenLegacyHasNoEvents() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BrapiIncomeAdapter(properties(""), builder);
        server.expect(requestTo("https://brapi.test/api/quote/VALE3?dividends=true"))
                .andRespond(withSuccess("{\"results\":[]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/v2/stocks/dividends?symbols=VALE3"))
                .andRespond(withSuccess("""
                        {"results":[{"symbol":"VALE3","data":{"cashDividends":[
                          {"rate":0.75,"paymentDate":"2026-09-03T00:00:00Z"}]}}]}
                        """, MediaType.APPLICATION_JSON));

        var events = adapter.buscarDividendos("VALE3");

        assertThat(events).singleElement().satisfies(event -> {
            assertThat(event.ticker()).isEqualTo("VALE3");
            assertThat(event.valorPorAcao()).isEqualByComparingTo("0.75");
        });
        server.verify();
    }

    @Test
    void ignoresV2PayloadWithoutArrayAndKeepsOtherTickerEvents() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BrapiIncomeAdapter(properties("token"), builder);
        server.expect(requestTo("https://brapi.test/api/quote/A?dividends=true"))
                .andRespond(withSuccess("{\"results\":[]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/quote/B?dividends=true"))
                .andRespond(withSuccess("{\"results\":[]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/v2/stocks/dividends?symbols=A,B"))
                .andRespond(withSuccess("{\"results\":[{\"symbol\":\"A\"},{\"symbol\":\"B\",\"data\":{\"cashDividends\":[{\"rate\":1,\"paymentDate\":\"2026-09-01T00:00:00Z\"}]}}]}", MediaType.APPLICATION_JSON));

        var result = adapter.buscarDividendos(List.of("A", "B"));

        assertThat(result).containsKey("B").doesNotContainKey("A");
        assertThat(result.get("B")).hasSize(1);
    }

    @Test
    void retriesV2WithoutAuthorizationWhenAuthenticatedAndLegacyFallbackAreUnavailable() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BrapiIncomeAdapter(properties("token"), builder);

        server.expect(requestTo("https://brapi.test/api/quote/AAPL?dividends=true"))
                .andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));
        server.expect(requestTo("https://brapi.test/api/v2/stocks/dividends?symbols=AAPL"))
                .andRespond(withStatus(HttpStatus.UNAUTHORIZED));
        server.expect(request -> {
                    assertThat(request.getURI().getPath()).isEqualTo("/api/quote/AAPL");
                    assertThat(request.getURI().getQuery()).contains("dividends=true");
                })
                .andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));
        server.expect(request -> {
                    assertThat(request.getURI().getPath()).isEqualTo("/api/v2/stocks/dividends");
                    assertThat(request.getURI().getQuery()).contains("symbols=AAPL");
                    assertThat(request.getHeaders().getFirst("Authorization")).isNull();
                })
                .andRespond(withSuccess("{\"results\":[{\"symbol\":\"AAPL\",\"data\":{\"cashDividends\":[{\"rate\":1,\"paymentDate\":\"2026-09-01T00:00:00Z\"}]}}]}", MediaType.APPLICATION_JSON));

        assertThat(adapter.buscarDividendos(List.of("AAPL"))).containsKey("AAPL");
        server.verify();
    }

    @Test
    void toleratesNullLegacyAndV2BodiesWithoutInventingEvents() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BrapiIncomeAdapter(properties("token"), builder);
        server.expect(requestTo("https://brapi.test/api/quote/NULL_BODY?dividends=true"))
                .andRespond(withSuccess("", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/v2/stocks/dividends?symbols=NULL_BODY"))
                .andRespond(withSuccess("", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/quote/NULL_BODY?dividends=true"))
                .andRespond(withSuccess("", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/v2/stocks/dividends?symbols=NULL_BODY"))
                .andRespond(withSuccess("", MediaType.APPLICATION_JSON));

        org.assertj.core.api.Assertions.assertThatThrownBy(() -> adapter.buscarDividendos("NULL_BODY"))
                .isInstanceOf(IllegalStateException.class);
        server.verify();
    }

    @Test
    void ignoresV2EventWithoutSymbolInsteadOfAssigningAnotherTicker() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BrapiIncomeAdapter(properties("token"), builder);
        server.expect(requestTo("https://brapi.test/api/quote/NO_SYMBOL?dividends=true"))
                .andRespond(withSuccess("{\"results\":[]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/v2/stocks/dividends?symbols=NO_SYMBOL"))
                .andRespond(withSuccess("{\"results\":[{\"data\":{\"cashDividends\":[{\"rate\":1,\"paymentDate\":\"2026-09-01T00:00:00Z\"}]}}]}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://brapi.test/api/quote/NO_SYMBOL?dividends=true"))
                .andRespond(withSuccess("{\"results\":[]}", MediaType.APPLICATION_JSON));

        assertThat(adapter.buscarDividendos("NO_SYMBOL")).isEmpty();
        server.verify();
    }
}
