package com.example.carteirainvestimento.api;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.carteirainvestimento.domain.Corretora;
import com.example.carteirainvestimento.domain.Usuario;
import com.example.carteirainvestimento.enums.PerfilUsuario;
import com.example.carteirainvestimento.repository.CorretoraRepository;
import com.example.carteirainvestimento.repository.UsuarioRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = {
        "app.security.test-permit-all=false",
        "app.auth.refresh-cookie-secure=true",
        "app.auth.refresh-cookie-same-site=Strict",
        "spring.datasource.url=jdbc:h2:mem:broker-admin-security;MODE=PostgreSQL;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE"
})
@AutoConfigureMockMvc
@TestPropertySource(properties = "spring.jpa.hibernate.ddl-auto=create-drop")
class CorretoraAdministracaoSecurityTest {
    @Autowired private MockMvc mockMvc;
    @Autowired private UsuarioRepository usuarios;
    @Autowired private CorretoraRepository corretoras;
    @Autowired private PasswordEncoder encoder;
    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    void unauthenticatedAndUserCannotMutateBrokerButCanConsult() throws Exception {
        Corretora corretora = broker();
        mockMvc.perform(get("/api/v1/corretoras")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/corretoras/{id}", corretora.getId())).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/v1/corretoras/cnpj/{cnpj}", corretora.getCnpj())).andExpect(status().isUnauthorized());
        String userToken = token("user");
        mockMvc.perform(get("/api/v1/corretoras").header("Authorization", bearer(userToken)))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/corretoras/{id}", corretora.getId())
                        .header("Authorization", bearer(userToken)))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/corretoras/cnpj/{cnpj}", corretora.getCnpj())
                        .header("Authorization", bearer(userToken)))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/v1/corretoras")
                        .header("Authorization", bearer(userToken)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cnpj\":\"12.345.678/0001-95\",\"cep\":\"01001-000\",\"numero\":\"1\"}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(put("/api/v1/corretoras/{id}", corretora.getId())
                        .header("Authorization", bearer(userToken)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"numero\":\"2\"}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/v1/corretoras/{id}", corretora.getId())
                        .header("Authorization", bearer(userToken)))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/corretoras/{id}/revalidacao-empresarial", corretora.getId())
                        .header("Authorization", bearer(userToken)))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanUpdateAndDeleteUnlinkedBroker() throws Exception {
        String adminToken = token("admin");
        Corretora corretora = broker();
        mockMvc.perform(put("/api/v1/corretoras/{id}", corretora.getId())
                        .header("Authorization", bearer(adminToken)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"numero\":\"20\",\"complemento\":\"Sala 3\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(delete("/api/v1/corretoras/{id}", corretora.getId())
                        .header("Authorization", bearer(adminToken)))
                .andExpect(status().isNoContent());
    }

    private Corretora broker() {
        Corretora result = new Corretora();
        result.setCnpj(String.format("%014d", Math.abs(UUID.randomUUID().getMostSignificantBits()) % 100000000000000L));
        result.setRazaoSocial("Corretora de teste");
        result.setDataCadastro(OffsetDateTime.now(ZoneOffset.UTC));
        result.setValidadaMercadoFinanceiro(true);
        return corretoras.saveAndFlush(result);
    }

    private String token(String prefix) throws Exception {
        String email = prefix + "+" + UUID.randomUUID() + "@example.com";
        Usuario user = new Usuario();
        user.setNome(prefix);
        user.setEmail(email);
        user.setSenha(encoder.encode("Senha123!"));
        user.setPerfil("admin".equals(prefix) ? PerfilUsuario.ADMIN : PerfilUsuario.USER);
        user.setAtivo(true);
        user.setCriadoEm(OffsetDateTime.now(ZoneOffset.UTC));
        user.setAtualizadoEm(OffsetDateTime.now(ZoneOffset.UTC));
        usuarios.saveAndFlush(user);
        return mapper.readTree(mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"senha\":\"Senha123!\",\"manterConectado\":false}"))
                .andReturn().getResponse().getContentAsString()).get("accessToken").asText();
    }

    private String bearer(String token) { return "Bearer " + token; }
}
