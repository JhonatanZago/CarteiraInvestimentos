package com.example.carteirainvestimento.integration.adapter;

import com.example.carteirainvestimento.dto.insight.DisponibilidadeInsight;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class BancoCentralMarketIndicatorAdapterTest {
    private RestClient.Builder builder() {
        var converter = new MappingJackson2HttpMessageConverter(new ObjectMapper()) {
            @Override public boolean canRead(Class<?> clazz, MediaType mediaType) {
                return JsonNode.class.isAssignableFrom(clazz) && super.canRead(clazz, mediaType);
            }
        };
        return RestClient.builder().messageConverters(converters -> converters.add(0, converter));
    }

    @Test
    void mapsIbovespaAndSeriesValues() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BancoCentralMarketIndicatorAdapter(builder);
        server.expect(requestTo("https://query1.finance.yahoo.com/v8/finance/chart/%255EBVSP?range=1mo&interval=1d"))
                .andRespond(withSuccess("{" + "\"chart\":{\"result\":[{\"meta\":{\"regularMarketPrice\":120000,\"previousClose\":119000,\"regularMarketTime\":1725450000}}]}}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.bcb.gov.br/dados/serie/bcdata.sgs.4389/dados/ultimos/1?formato=json"))
                .andRespond(withSuccess("[{\"valor\":\"10,50\",\"data\":\"04/09/2026\"}]", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/1?formato=json"))
                .andRespond(withSuccess("[{\"valor\":\"5.42\",\"data\":\"04/09/2026\"}]", MediaType.APPLICATION_JSON));

        var result = adapter.buscarIndicadores();
        assertThat(result.get(0).disponibilidade()).isEqualTo(DisponibilidadeInsight.AVAILABLE);
        assertThat(result.get(0).variacaoPercentual()).isNotNull();
        assertThat(result.get(1).disponibilidade()).isEqualTo(DisponibilidadeInsight.UNAVAILABLE);
        server.verify();
    }

    @Test
    void marksZeroEmptyMalformedAndMissingExternalResponsesUnavailable() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BancoCentralMarketIndicatorAdapter(builder);
        server.expect(requestTo("https://query1.finance.yahoo.com/v8/finance/chart/%255EBVSP?range=1mo&interval=1d"))
                .andRespond(withSuccess("{}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.bcb.gov.br/dados/serie/bcdata.sgs.4389/dados/ultimos/1?formato=json"))
                .andRespond(withSuccess("[]", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/1?formato=json"))
                .andRespond(withSuccess("[{\"valor\":\"0\",\"data\":\"bad-date\"}]", MediaType.APPLICATION_JSON));
        assertThat(adapter.buscarIndicadores()).allMatch(item -> item.disponibilidade() == DisponibilidadeInsight.UNAVAILABLE);
        server.verify();
    }

    @Test
    void handlesInvalidNumbersDatesAndEmptyBodiesForSeries() {
        RestClient.Builder builder = builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        var adapter = new BancoCentralMarketIndicatorAdapter(builder);
        server.expect(requestTo("https://query1.finance.yahoo.com/v8/finance/chart/%255EBVSP?range=1mo&interval=1d"))
                .andRespond(withSuccess("{\"chart\":{\"result\":[{\"meta\":{\"regularMarketPrice\":0,\"previousClose\":100}}]}}", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.bcb.gov.br/dados/serie/bcdata.sgs.4389/dados/ultimos/1?formato=json"))
                .andRespond(withSuccess("[{\"valor\":\"abc\",\"data\":\"04/09/2026\"}]", MediaType.APPLICATION_JSON));
        server.expect(requestTo("https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/1?formato=json"))
                .andRespond(withSuccess("[{\"valor\":\"5\",\"data\":\"invalid\"}]", MediaType.APPLICATION_JSON));

        assertThat(adapter.buscarIndicadores()).allMatch(item -> item.disponibilidade() == DisponibilidadeInsight.UNAVAILABLE);
        server.verify();
    }
}
