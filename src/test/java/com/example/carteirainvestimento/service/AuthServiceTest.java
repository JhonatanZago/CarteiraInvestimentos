package com.example.carteirainvestimento.service;

import com.example.carteirainvestimento.domain.RefreshToken;
import com.example.carteirainvestimento.domain.PasswordResetToken;
import com.example.carteirainvestimento.domain.Usuario;
import com.example.carteirainvestimento.dto.auth.CadastroUsuarioRequest;
import com.example.carteirainvestimento.dto.auth.LoginRequest;
import com.example.carteirainvestimento.dto.auth.RedefinirSenhaRequest;
import com.example.carteirainvestimento.enums.PerfilUsuario;
import com.example.carteirainvestimento.exception.BusinessRuleException;
import com.example.carteirainvestimento.exception.DuplicateResourceException;
import com.example.carteirainvestimento.repository.PasswordResetTokenRepository;
import com.example.carteirainvestimento.repository.RefreshTokenRepository;
import com.example.carteirainvestimento.repository.UsuarioRepository;
import java.time.OffsetDateTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock UsuarioRepository usuarios;
    @Mock RefreshTokenRepository refreshTokens;
    @Mock PasswordResetTokenRepository resetTokens;
    @Mock PasswordEncoder encoder;
    @Mock AuthTokenService tokens;
    @Mock ObjectProvider<PasswordResetDelivery> deliveries;
    private AuthService service;

    @BeforeEach void setUp() {
        when(deliveries.getIfAvailable(any())).thenReturn((email, token) -> { });
        service = new AuthService(usuarios, refreshTokens, resetTokens, encoder, tokens, deliveries);
    }

    @Test void registersNormalizedUserAndRejectsPasswordMismatchAndDuplicate() {
        when(usuarios.existsByEmailIgnoreCase("a@b.com")).thenReturn(false);
        when(encoder.encode("secret")).thenReturn("encoded");
        when(usuarios.save(any(Usuario.class))).thenAnswer(i -> i.getArgument(0));
        var saved = service.cadastrar(new CadastroUsuarioRequest(" Ana ", " A@B.COM ", "secret", "secret"));
        assertThat(saved.getNome()).isEqualTo("Ana");
        assertThat(saved.getEmail()).isEqualTo("a@b.com");
        assertThat(saved.getPerfil()).isEqualTo(PerfilUsuario.USER);
        assertThatThrownBy(() -> service.cadastrar(new CadastroUsuarioRequest("Ana", "a@b.com", "x", "y")))
                .isInstanceOf(BusinessRuleException.class);
        when(usuarios.existsByEmailIgnoreCase("a@b.com")).thenReturn(true);
        assertThatThrownBy(() -> service.cadastrar(new CadastroUsuarioRequest("Ana", "a@b.com", "x", "x")))
                .isInstanceOf(DuplicateResourceException.class);
    }

    @Test void acceptsOnlyActiveUsersWithMatchingPasswordAndUsesConnectionTtl() {
        Usuario user = user(true);
        when(usuarios.findByEmailIgnoreCase("a@b.com")).thenReturn(Optional.of(user));
        when(encoder.matches("secret", "encoded")).thenReturn(true);
        when(tokens.randomToken()).thenReturn("raw");
        when(tokens.hash("raw")).thenReturn("hash");
        when(tokens.accessToken(1L, PerfilUsuario.USER, AuthService.ACCESS_TTL)).thenReturn("jwt");
        var result = service.login(new LoginRequest(" A@B.COM ", "secret", true));
        assertThat(result.refreshTtlSeconds()).isEqualTo(2592000);
        verify(refreshTokens).save(any(RefreshToken.class));

        user.setAtivo(false);
        assertThatThrownBy(() -> service.login(new LoginRequest("a@b.com", "secret", false)))
                .isInstanceOf(BusinessRuleException.class);
        when(usuarios.findByEmailIgnoreCase("a@b.com")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.login(new LoginRequest("a@b.com", "secret", false)))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test void rejectsInvalidRefreshAndDeletesOnlyPresentLogoutToken() {
        assertThatThrownBy(() -> service.refresh(null)).isInstanceOf(BusinessRuleException.class);
        when(tokens.hash("bad")).thenReturn("bad-hash");
        when(refreshTokens.findByTokenHashForUpdate("bad-hash")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.refresh("bad")).isInstanceOf(BusinessRuleException.class);
        service.logout(null);
        service.logout("bad");
        verify(refreshTokens, never()).delete(any());
    }

    @Test void rotatesValidRefreshTokenAndRejectsUsedOrExpiredTokens() {
        Usuario user = user(true);
        RefreshToken token = new RefreshToken(); token.setUsuario(user); token.setExpiraEm(OffsetDateTime.now().plusMinutes(5)); token.setUsado(false);
        when(tokens.hash("old")).thenReturn("old-hash"); when(tokens.hash("next")).thenReturn("next-hash");
        when(tokens.randomToken()).thenReturn("next"); when(tokens.accessToken(1L, PerfilUsuario.USER, AuthService.ACCESS_TTL)).thenReturn("jwt");
        when(refreshTokens.findByTokenHashForUpdate("old-hash")).thenReturn(Optional.of(token));
        var result = service.refresh("old");
        assertThat(result.refreshToken()).isEqualTo("next"); assertThat(token.isUsado()).isTrue(); verify(refreshTokens).save(any(RefreshToken.class));
        token.setUsado(true);
        assertThatThrownBy(() -> service.refresh("old")).isInstanceOf(BusinessRuleException.class);
        token.setUsado(false); token.setExpiraEm(OffsetDateTime.now().minusMinutes(1));
        assertThatThrownBy(() -> service.refresh("old")).isInstanceOf(BusinessRuleException.class);
    }

    @Test void returnsOnlyActiveUserForMe() {
        when(usuarios.findById(1L)).thenReturn(Optional.of(user(true)));
        assertThat(service.me(1L).getEmail()).isEqualTo("a@b.com");
        when(usuarios.findById(2L)).thenReturn(Optional.of(user(false)));
        assertThatThrownBy(() -> service.me(2L)).isInstanceOf(com.example.carteirainvestimento.exception.ResourceNotFoundException.class);
    }

    @Test void resetsPasswordAndInvalidatesRefreshTokens() {
        Usuario user = user(true);
        PasswordResetToken reset = new PasswordResetToken();
        reset.setUsuario(user); reset.setExpiraEm(OffsetDateTime.now().plusMinutes(5)); reset.setUsado(false);
        when(tokens.hash("reset")).thenReturn("reset-hash");
        when(resetTokens.findByTokenHash("reset-hash")).thenReturn(Optional.of(reset));
        when(encoder.encode("new-secret")).thenReturn("new-encoded");
        when(usuarios.save(any(Usuario.class))).thenAnswer(i -> i.getArgument(0));

        service.redefinir(new RedefinirSenhaRequest("reset", "new-secret", "new-secret"));

        assertThat(user.getSenha()).isEqualTo("new-encoded");
        assertThat(reset.isUsado()).isTrue();
        verify(refreshTokens).deleteByUsuarioId(1L);
        verify(resetTokens).save(reset);
    }

    @Test void rejectsPasswordResetMismatchInvalidUsedAndExpiredTokens() {
        assertThatThrownBy(() -> service.redefinir(new RedefinirSenhaRequest("x", "a", "b")))
                .isInstanceOf(BusinessRuleException.class);
        when(tokens.hash("x")).thenReturn("x-hash");
        when(resetTokens.findByTokenHash("x-hash")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.redefinir(new RedefinirSenhaRequest("x", "a", "a")))
                .isInstanceOf(BusinessRuleException.class);

        PasswordResetToken reset = new PasswordResetToken();
        reset.setExpiraEm(OffsetDateTime.now().plusMinutes(5)); reset.setUsado(true);
        when(resetTokens.findByTokenHash("x-hash")).thenReturn(Optional.of(reset));
        assertThatThrownBy(() -> service.redefinir(new RedefinirSenhaRequest("x", "a", "a")))
                .isInstanceOf(BusinessRuleException.class);
        reset.setUsado(false); reset.setExpiraEm(OffsetDateTime.now().minusMinutes(1));
        assertThatThrownBy(() -> service.redefinir(new RedefinirSenhaRequest("x", "a", "a")))
                .isInstanceOf(BusinessRuleException.class);
    }

    @Test void requestsResetOnlyForExistingUsers() {
        Usuario user = user(true);
        when(usuarios.findByEmailIgnoreCase("a@b.com")).thenReturn(Optional.of(user));
        when(tokens.randomToken()).thenReturn("reset");
        when(tokens.hash("reset")).thenReturn("reset-hash");
        service.solicitarReset(" A@B.COM ");
        verify(resetTokens).save(any(PasswordResetToken.class));
        verify(usuarios).findByEmailIgnoreCase("a@b.com");

        when(usuarios.findByEmailIgnoreCase("missing@b.com")).thenReturn(Optional.empty());
        service.solicitarReset("missing@b.com");
        verify(resetTokens, times(1)).save(any(PasswordResetToken.class));
    }

    private Usuario user(boolean active) {
        Usuario user = new Usuario(); user.setId(1L); user.setNome("Ana"); user.setEmail("a@b.com");
        user.setSenha("encoded"); user.setPerfil(PerfilUsuario.USER); user.setAtivo(active); return user;
    }
}
