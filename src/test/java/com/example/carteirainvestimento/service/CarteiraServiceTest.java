package com.example.carteirainvestimento.service;

import com.example.carteirainvestimento.domain.Carteira;
import com.example.carteirainvestimento.dto.carteira.CarteiraRequest;
import com.example.carteirainvestimento.exception.BusinessRuleException;
import com.example.carteirainvestimento.repository.AtivoCarteiraRepository;
import com.example.carteirainvestimento.repository.CarteiraRepository;
import com.example.carteirainvestimento.repository.PortfolioSnapshotRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CarteiraServiceTest {
    @Test void createsListsUpdatesAndDeletesAnEmptyPortfolio() {
        CarteiraRepository repo = mock(CarteiraRepository.class); AtivoCarteiraRepository ativos = mock(AtivoCarteiraRepository.class); PortfolioSnapshotRepository snapshots = mock(PortfolioSnapshotRepository.class);
        Carteira carteira = new Carteira(); carteira.setId(1L);
        when(repo.save(any(Carteira.class))).thenAnswer(i -> { Carteira c=i.getArgument(0); c.setId(1L); return c; });
        when(repo.findById(1L)).thenReturn(Optional.of(carteira)); when(repo.findAll(any(PageRequest.class))).thenReturn(new PageImpl<>(List.of(carteira)));
        var service = new CarteiraService(repo, ativos, snapshots);
        assertThat(service.criar(new CarteiraRequest("Minha", "Desc")).getNome()).isEqualTo("Minha");
        assertThat(service.listar(PageRequest.of(0, 10))).hasSize(1);
        carteira.setNome("Atualizada"); assertThat(service.atualizar(1L, new CarteiraRequest("Atualizada", null))).isSameAs(carteira);
        when(ativos.existsByCarteiraId(1L)).thenReturn(false); service.excluir(1L); verify(snapshots).deleteByCarteiraId(1L); verify(repo).delete(carteira);
    }

    @Test void rejectsMissingPortfolioAndPortfolioWithPositions() {
        CarteiraRepository repo = mock(CarteiraRepository.class); AtivoCarteiraRepository ativos = mock(AtivoCarteiraRepository.class);
        when(repo.findById(9L)).thenReturn(Optional.empty());
        var service = new CarteiraService(repo, ativos);
        assertThatThrownBy(() -> service.buscar(9L)).isInstanceOf(com.example.carteirainvestimento.exception.ResourceNotFoundException.class);
        Carteira carteira = new Carteira(); carteira.setId(1L); when(repo.findById(1L)).thenReturn(Optional.of(carteira)); when(ativos.existsByCarteiraId(1L)).thenReturn(true);
        assertThatThrownBy(() -> service.excluir(1L)).isInstanceOf(BusinessRuleException.class);
    }
}
