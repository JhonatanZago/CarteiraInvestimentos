package com.example.carteirainvestimento.config;

import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpMethod;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class RestClientConfigTest {
    private RestClient.Builder builder() {
        var config = new RestClientConfig();
        var factory = config.integrationRequestFactory(new IntegrationHttpProperties(Duration.ofSeconds(1), Duration.ofSeconds(1)));
        return config.restClientBuilder(factory);
    }

    @Test void retriesTransientGetFailuresBeforeReturningSuccess() {
        var builder = builder();
        var server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://test.local/data")).andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));
        server.expect(requestTo("https://test.local/data")).andRespond(withStatus(HttpStatus.BAD_GATEWAY));
        server.expect(requestTo("https://test.local/data")).andRespond(withSuccess());
        builder.build().get().uri("https://test.local/data").retrieve().toBodilessEntity();
        server.verify();
    }

    @Test void retriesRateLimitTwiceAndThenReturnsProviderError() {
        var builder = builder();
        var server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://test.local/data")).andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));
        server.expect(requestTo("https://test.local/data")).andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));
        server.expect(requestTo("https://test.local/data")).andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));
        try { builder.build().get().uri("https://test.local/data").retrieve().toBodilessEntity(); }
        catch (RuntimeException expected) { }
        server.verify();
    }

    @Test void doesNotRetryClientErrorsOrNonGetRequests() {
        var builder = builder();
        var server = MockRestServiceServer.bindTo(builder).build();
        server.expect(requestTo("https://test.local/data"))
                .andExpect(method(HttpMethod.GET))
                .andRespond(withStatus(HttpStatus.BAD_REQUEST));
        try { builder.build().get().uri("https://test.local/data").retrieve().toBodilessEntity(); }
        catch (RuntimeException expected) { }

        server.reset();
        server.expect(requestTo("https://test.local/data"))
                .andExpect(method(HttpMethod.POST))
                .andRespond(withStatus(HttpStatus.INTERNAL_SERVER_ERROR));
        try { builder.build().post().uri("https://test.local/data").retrieve().toBodilessEntity(); }
        catch (RuntimeException expected) { }
        server.verify();
    }
}
