package com.example.carteirainvestimento.service;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.carteirainvestimento.domain.Usuario;
import com.example.carteirainvestimento.dto.admin.AdminCreateUserRequest;
import com.example.carteirainvestimento.dto.admin.AdminStatusRequest;
import com.example.carteirainvestimento.dto.admin.AdminUpdateUserRequest;
import com.example.carteirainvestimento.dto.admin.AdminPasswordRequest;
import com.example.carteirainvestimento.enums.PerfilUsuario;
import com.example.carteirainvestimento.exception.BusinessRuleException;
import com.example.carteirainvestimento.exception.DuplicateResourceException;
import com.example.carteirainvestimento.repository.RefreshTokenRepository;
import com.example.carteirainvestimento.repository.UsuarioRepository;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

class UsuarioAdministracaoServiceTddTest {
    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final RefreshTokenRepository refreshTokens = mock(RefreshTokenRepository.class);
    private final PasswordEncoder encoder = mock(PasswordEncoder.class);
    private final UsuarioAdministracaoService service = new UsuarioAdministracaoService(usuarios, refreshTokens, encoder);

    @Test
    void rejectsDemotionOfTheLastActiveAdmin() {
        Usuario admin = user(7L, "admin@example.com", PerfilUsuario.ADMIN, true);
        when(usuarios.findById(7L)).thenReturn(Optional.of(admin));
        when(usuarios.countByPerfilAndAtivoTrue(PerfilUsuario.ADMIN)).thenReturn(1L);

        assertThrows(BusinessRuleException.class, () -> service.atualizar(7L,
                new AdminUpdateUserRequest("Admin", "admin@example.com", PerfilUsuario.USER)));
        verify(usuarios, never()).save(any());
    }

    @Test
    void rejectsDuplicateEmailWhenUpdatingUser() {
        Usuario user = user(8L, "old@example.com", PerfilUsuario.USER, true);
        when(usuarios.findById(8L)).thenReturn(Optional.of(user));
        when(usuarios.existsByEmailIgnoreCase("used@example.com")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> service.atualizar(8L,
                new AdminUpdateUserRequest("User", "used@example.com", PerfilUsuario.USER)));
        verify(usuarios, never()).save(any());
    }

    @Test
    void updatesExistingEmailAndAllowsAdminProfileToRemainAdmin() {
        Usuario admin = user(14L, "ADMIN@EXAMPLE.COM", PerfilUsuario.ADMIN, true);
        when(usuarios.findById(14L)).thenReturn(Optional.of(admin));
        when(usuarios.save(admin)).thenReturn(admin);

        service.atualizar(14L, new AdminUpdateUserRequest("Admin", " admin@example.com ", PerfilUsuario.ADMIN));

        verify(usuarios, never()).existsByEmailIgnoreCase(any());
        verify(usuarios).save(admin);
    }

    @Test
    void rejectsMismatchedPasswordBeforePersisting() {
        assertThrows(BusinessRuleException.class, () -> service.criar(
                new AdminCreateUserRequest("User", "new@example.com", "one", "two")));
        verify(usuarios, never()).save(any());
    }

    @Test
    void rejectsMismatchedAdministrativePasswordBeforeChangingCredentials() {
        assertThrows(BusinessRuleException.class, () -> service.alterarSenha(7L,
                new AdminPasswordRequest("one", "two")));
        verify(usuarios, never()).findById(7L);
        verify(usuarios, never()).save(any());
    }

    @Test
    void rejectsDeactivationOfTheLastActiveAdmin() {
        Usuario admin = user(9L, "admin2@example.com", PerfilUsuario.ADMIN, true);
        when(usuarios.findById(9L)).thenReturn(Optional.of(admin));
        when(usuarios.countByPerfilAndAtivoTrue(PerfilUsuario.ADMIN)).thenReturn(1L);

        assertThrows(BusinessRuleException.class, () -> service.atualizarStatus(9L, new AdminStatusRequest(false)));
        verify(usuarios, never()).save(any());
    }

    @Test
    void keepsInactiveAdminAndAllowsReactivationWithoutCountingAdmins() {
        Usuario admin = user(15L, "inactive-admin@example.com", PerfilUsuario.ADMIN, false);
        when(usuarios.findById(15L)).thenReturn(Optional.of(admin));
        when(usuarios.save(admin)).thenReturn(admin);

        service.atualizarStatus(15L, new AdminStatusRequest(true));

        verify(usuarios, never()).countByPerfilAndAtivoTrue(any());
        verify(usuarios).save(admin);
    }

    @Test
    void updatesUserWithNewAvailableEmail() {
        Usuario user = user(16L, "old@example.com", PerfilUsuario.USER, true);
        when(usuarios.findById(16L)).thenReturn(Optional.of(user));
        when(usuarios.existsByEmailIgnoreCase("new@example.com")).thenReturn(false);
        when(usuarios.save(user)).thenReturn(user);

        service.atualizar(16L, new AdminUpdateUserRequest("User", "new@example.com", PerfilUsuario.USER));

        verify(usuarios).existsByEmailIgnoreCase("new@example.com");
        verify(usuarios).save(user);
    }

    @Test void createsListsAndUpdatesUsersWhenRulesAllow() {
        when(usuarios.existsByEmailIgnoreCase("new@example.com")).thenReturn(false);
        when(encoder.encode("secret")).thenReturn("encoded");
        when(usuarios.save(any(Usuario.class))).thenAnswer(i -> i.getArgument(0));
        var created = service.criar(new AdminCreateUserRequest(" New ", " NEW@EXAMPLE.COM ", "secret", "secret"));
        org.junit.jupiter.api.Assertions.assertEquals("new@example.com", created.email());
        Usuario admin = user(10L, "admin@example.com", PerfilUsuario.ADMIN, true);
        when(usuarios.findById(10L)).thenReturn(Optional.of(admin)); when(usuarios.countByPerfilAndAtivoTrue(PerfilUsuario.ADMIN)).thenReturn(2L);
        service.atualizar(10L, new AdminUpdateUserRequest("Admin", "admin@example.com", PerfilUsuario.USER));
        service.atualizarStatus(10L, new AdminStatusRequest(false));
        service.alterarSenha(10L, new AdminPasswordRequest("new", "new"));
        verify(refreshTokens).deleteByUsuarioId(10L);
    }

    @Test void listsAndFindsUsersAndRejectsMissingUser() {
        Usuario user = user(11L, "user@example.com", PerfilUsuario.USER, true);
        when(usuarios.findAll()).thenReturn(java.util.List.of(user)); when(usuarios.findById(11L)).thenReturn(Optional.of(user));
        org.junit.jupiter.api.Assertions.assertEquals(1, service.listar().size());
        org.junit.jupiter.api.Assertions.assertEquals("user@example.com", service.buscar(11L).email());
        when(usuarios.findById(12L)).thenReturn(Optional.empty());
        assertThrows(com.example.carteirainvestimento.exception.ResourceNotFoundException.class, () -> service.buscar(12L));
    }

    private Usuario user(Long id, String email, PerfilUsuario perfil, boolean ativo) {
        Usuario user = new Usuario();
        user.setId(id);
        user.setEmail(email);
        user.setNome("User");
        user.setPerfil(perfil);
        user.setAtivo(ativo);
        return user;
    }
}
