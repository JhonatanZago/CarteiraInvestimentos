package com.example.carteirainvestimento.service;

import com.example.carteirainvestimento.domain.Corretora;
import com.example.carteirainvestimento.domain.StatusValidacaoCorretora;
import com.example.carteirainvestimento.dto.corretora.CorretoraCreateRequest;
import com.example.carteirainvestimento.dto.corretora.CorretoraUpdateRequest;
import com.example.carteirainvestimento.integration.adapter.EmpresaAdapter;
import com.example.carteirainvestimento.integration.adapter.EnderecoAdapter;
import com.example.carteirainvestimento.integration.dto.EmpresaConsulta;
import com.example.carteirainvestimento.integration.dto.EnderecoConsulta;
import com.example.carteirainvestimento.repository.CorretoraRepository;
import com.example.carteirainvestimento.repository.AtivoCarteiraRepository;
import com.example.carteirainvestimento.exception.AssetInUseException;
import com.example.carteirainvestimento.exception.BusinessRuleException;
import com.example.carteirainvestimento.exception.DuplicateResourceException;
import com.example.carteirainvestimento.exception.ExternalIntegrationException;
import com.example.carteirainvestimento.exception.ResourceNotFoundException;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;

class CorretoraRegistrationServiceTest {
    @Test
    void persistsOfficialDataAfterAllValidations() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        EmpresaAdapter empresa = cnpj -> new EmpresaConsulta(cnpj, "Corretora Oficial", "Oficial", "a@b.com", "11999999999", "ATIVA");
        EnderecoAdapter endereco = cep -> new EnderecoConsulta(cep, "Rua A", "Centro", "Sao Paulo", "SP");
        when(repository.existsByCnpj("12345678000195")).thenReturn(false);
        when(repository.save(any(Corretora.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Corretora result = new CorretoraRegistrationService(repository, empresa, endereco)
                .registrar(new CorretoraCreateRequest("12.345.678/0001-95", "01001-000", "10", "Sala 1"));

        assertThat(result.getCnpj()).isEqualTo("12345678000195");
        assertThat(result.getRazaoSocial()).isEqualTo("Corretora Oficial");
        assertThat(result.getFonteValidacaoMercado()).isEqualTo("BRASIL_API");
        assertThat(result.isValidadaMercadoFinanceiro()).isTrue();
        assertThat(result.getCep()).isEqualTo("01001000");
    }

    @Test
    void assignsCuratedLogoDuringRegistrationWhenBrokerIsKnown() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        when(repository.existsByCnpj("02332886000104")).thenReturn(false);
        when(repository.save(any(Corretora.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Corretora result = new CorretoraRegistrationService(repository,
                cnpj -> new EmpresaConsulta(cnpj, "XP Investimentos", "XP", null, null, "ATIVA"),
                cep -> new EnderecoConsulta(cep, "Rua A", "Centro", "Sao Paulo", "SP"))
                .registrar(new CorretoraCreateRequest("02.332.886/0001-04", "01001-000", "10", null));

        assertThat(result.getLogoUrl()).isEqualTo("/assets/brokers/xp-investimentos.svg");
        assertThat(result.getStatusLogo()).isEqualTo("AVAILABLE");
    }

    @Test
    void revalidatesAnActiveCompanyUsingBrasilApi() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        Corretora corretora = new Corretora();
        corretora.setCnpj("12345678000195");
        EmpresaAdapter empresa = cnpj -> new EmpresaConsulta(cnpj, "Corretora Atualizada", "Atualizada", null, null, "ATIVA");
        EnderecoAdapter endereco = cep -> new EnderecoConsulta(cep, "Rua A", "Centro", "Sao Paulo", "SP");
        when(repository.findById(7L)).thenReturn(Optional.of(corretora));
        when(repository.save(corretora)).thenReturn(corretora);

        Corretora result = new CorretoraRegistrationService(repository, empresa, endereco).revalidar(7L);

        assertThat(result.getStatusValidacao()).isEqualTo(StatusValidacaoCorretora.VALIDADA);
        assertThat(result.isValidadaMercadoFinanceiro()).isTrue();
        assertThat(result.getFonteValidacaoMercado()).isEqualTo("BRASIL_API");
    }

    @Test
    void assignsCuratedLogoWhenRevalidatingKnownBroker() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        Corretora corretora = new Corretora();
        corretora.setCnpj("02332886000104");
        when(repository.findById(13L)).thenReturn(Optional.of(corretora));
        when(repository.save(corretora)).thenReturn(corretora);

        Corretora result = new CorretoraRegistrationService(repository,
                cnpj -> new EmpresaConsulta(cnpj, "XP Investimentos", "XP", null, null, "ATIVA"),
                cep -> null).revalidar(13L);

        assertThat(result.getLogoUrl()).isEqualTo("/assets/brokers/xp-investimentos.svg");
        assertThat(result.getStatusLogo()).isEqualTo("AVAILABLE");
    }

    @Test
    void keepsRegistrationPendingWhenExternalCompanyProviderIsUnavailable() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        EmpresaAdapter empresa = cnpj -> { throw new ExternalIntegrationException("provider unavailable"); };
        EnderecoAdapter endereco = cep -> { throw new ExternalIntegrationException("cep unavailable"); };
        when(repository.existsByCnpj("12345678000195")).thenReturn(false);
        when(repository.save(any(Corretora.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Corretora result = new CorretoraRegistrationService(repository, empresa, endereco)
                .registrar(new CorretoraCreateRequest("12.345.678/0001-95", "01001-000", "10", null));

        assertThat(result.getStatusValidacao()).isEqualTo(StatusValidacaoCorretora.FONTE_INDISPONIVEL);
        assertThat(result.isValidadaMercadoFinanceiro()).isFalse();
        assertThat(result.getCep()).isEqualTo("01001000");
    }

    @Test
    void rejectsInactiveCompanyAndDuplicateCnpj() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        EmpresaAdapter inactive = cnpj -> new EmpresaConsulta(cnpj, "Inativa", null, null, null, "INAPTA");
        EnderecoAdapter endereco = cep -> new EnderecoConsulta(cep, null, null, null, null);
        when(repository.existsByCnpj("12345678000195")).thenReturn(false);

        assertThatThrownBy(() -> new CorretoraRegistrationService(repository, inactive, endereco)
                .registrar(new CorretoraCreateRequest("12.345.678/0001-95", "01001-000", "10", null)))
                .isInstanceOf(BusinessRuleException.class);

        when(repository.existsByCnpj("12345678000195")).thenReturn(true);
        assertThatThrownBy(() -> new CorretoraRegistrationService(repository, inactive, endereco)
                .registrar(new CorretoraCreateRequest("12.345.678/0001-95", "01001-000", "10", null)))
                .isInstanceOf(DuplicateResourceException.class);
    }

    @Test
    void refusesDeletionWhenBrokerHasPositions() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        AtivoCarteiraRepository ativos = mock(AtivoCarteiraRepository.class);
        Corretora corretora = new Corretora();
        when(repository.findById(3L)).thenReturn(Optional.of(corretora));
        when(ativos.existsByCorretoraId(3L)).thenReturn(true);

        assertThatThrownBy(() -> new CorretoraRegistrationService(repository, cnpj -> null, cep -> null, ativos).excluir(3L))
                .isInstanceOf(AssetInUseException.class);
    }

    @Test
    void handlesInvalidAddressAndAllowsDeletionWithoutPositions() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        AtivoCarteiraRepository ativos = mock(AtivoCarteiraRepository.class);
        when(repository.existsByCnpj("12345678000195")).thenReturn(false);
        when(repository.save(any(Corretora.class))).thenAnswer(invocation -> invocation.getArgument(0));
        var service = new CorretoraRegistrationService(repository,
                cnpj -> new EmpresaConsulta(cnpj, "Empresa", null, null, null, "ATIVA"),
                cep -> { throw new com.example.carteirainvestimento.exception.ResourceNotFoundException("cep"); }, ativos);
        var result = service.registrar(new CorretoraCreateRequest("12.345.678/0001-95", "01001-000", "1", null));
        assertThat(result.getCep()).isEqualTo("01001000");
        when(repository.findById(9L)).thenReturn(Optional.of(result));
        when(ativos.existsByCorretoraId(9L)).thenReturn(false);
        service.excluir(9L);
        org.mockito.Mockito.verify(repository).delete(result);
    }

    @Test
    void rejectsInvalidCnpjAndMarksInactiveCompanyOnRevalidation() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        assertThatThrownBy(() -> new CorretoraRegistrationService(repository, cnpj -> null, cep -> null)
                .registrar(new CorretoraCreateRequest("00000000000000", "01001000", "1", null)))
                .isInstanceOf(BusinessRuleException.class);
        Corretora corretora = new Corretora(); corretora.setCnpj("12345678000195");
        when(repository.findById(8L)).thenReturn(Optional.of(corretora));
        when(repository.save(corretora)).thenReturn(corretora);
        var result = new CorretoraRegistrationService(repository,
                cnpj -> new EmpresaConsulta(cnpj, "Empresa", null, null, null, "INAPTA"), cep -> null).revalidar(8L);
        assertThat(result.getStatusValidacao()).isEqualTo(StatusValidacaoCorretora.NAO_AUTORIZADA);
        assertThat(result.isValidadaMercadoFinanceiro()).isFalse();
    }

    @Test
    void updatesOnlyAdministrativeFieldsAndPreservesIdentity() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        Corretora corretora = new Corretora();
        corretora.setId(7L);
        corretora.setCnpj("12345678000195");
        corretora.setRazaoSocial("Razao original");
        when(repository.findById(7L)).thenReturn(Optional.of(corretora));
        when(repository.save(corretora)).thenReturn(corretora);

        Corretora result = new CorretoraRegistrationService(repository, cnpj -> null, cep -> null)
                .atualizar(7L, new CorretoraUpdateRequest("10", "Sala 2", "novo@corretora.com", "11900000000", "https://corretora.example"));

        assertThat(result.getId()).isEqualTo(7L);
        assertThat(result.getCnpj()).isEqualTo("12345678000195");
        assertThat(result.getRazaoSocial()).isEqualTo("Razao original");
        assertThat(result.getNumero()).isEqualTo("10");
        assertThat(result.getWebsite()).isEqualTo("https://corretora.example");
        verify(repository).save(corretora);
    }

    @Test
    void rejectsUpdateForMissingBroker() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> new CorretoraRegistrationService(repository, cnpj -> null, cep -> null)
                .atualizar(99L, new CorretoraUpdateRequest("1", null, null, null, null)))
                .isInstanceOf(com.example.carteirainvestimento.exception.ResourceNotFoundException.class);
    }

    @Test
    void rejectsDeleteAndRevalidationForMissingBroker() {
        CorretoraRepository repository = mock(CorretoraRepository.class);
        when(repository.findById(101L)).thenReturn(Optional.empty());
        var service = new CorretoraRegistrationService(repository, cnpj -> null, cep -> null);

        assertThatThrownBy(() -> service.excluir(101L)).isInstanceOf(ResourceNotFoundException.class);
        assertThatThrownBy(() -> service.revalidar(101L)).isInstanceOf(ResourceNotFoundException.class);
    }
}
