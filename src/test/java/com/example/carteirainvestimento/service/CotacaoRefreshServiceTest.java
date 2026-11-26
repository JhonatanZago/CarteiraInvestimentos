package com.example.carteirainvestimento.service;

import com.example.carteirainvestimento.domain.Acao;
import com.example.carteirainvestimento.enums.FonteCotacao;
import com.example.carteirainvestimento.enums.Mercado;
import com.example.carteirainvestimento.enums.Moeda;
import com.example.carteirainvestimento.exception.ResourceNotFoundException;
import com.example.carteirainvestimento.integration.dto.CotacaoConsulta;
import com.example.carteirainvestimento.integration.facade.CotacaoFacade;
import com.example.carteirainvestimento.repository.AcaoRepository;
import com.example.carteirainvestimento.repository.AtivoCarteiraRepository;
import com.example.carteirainvestimento.repository.HistoricoCotacaoRepository;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

class CotacaoRefreshServiceTest {
    @Test void refreshesQuoteCreatesHistoryAndNotifiesEveryPortfolio() {
        var acoes = mock(AcaoRepository.class); var historicos = mock(HistoricoCotacaoRepository.class);
        var cotacoes = mock(CotacaoFacade.class); var ativos = mock(AtivoCarteiraRepository.class); var snapshots = mock(PortfolioSnapshotService.class);
        Acao acao = new Acao(); acao.setId(1L); acao.setTicker("PETR4"); acao.setMercado(Mercado.BRASIL);
        var time = OffsetDateTime.parse("2026-09-01T12:00:00Z");
        when(acoes.findById(1L)).thenReturn(Optional.of(acao));
        when(cotacoes.buscarCotacao("PETR4", Mercado.BRASIL)).thenReturn(new CotacaoConsulta("PETR4", "Petrobras", Mercado.BRASIL, Moeda.BRL, new BigDecimal("40"), time, "https://logo", FonteCotacao.BRAPI, "BR", "B3", "BVMF"));
        when(historicos.existsByAcaoIdAndDataHoraCotacao(1L, time)).thenReturn(false);
        when(ativos.findCarteiraIdsByAcaoId(1L)).thenReturn(List.of(10L, 11L));
        when(acoes.save(acao)).thenReturn(acao);
        assertThat(new CotacaoRefreshService(acoes, historicos, cotacoes, ativos, snapshots).atualizar(1L)).isSameAs(acao);
        verify(historicos).save(any()); verify(snapshots).registrarEvento(eq(10L), any()); verify(snapshots).registrarEvento(eq(11L), any());
        assertThat(acao.getCotacaoAtual()).isEqualByComparingTo("40");
    }

    @Test void avoidsDuplicateHistoryAndRejectsMissingAsset() {
        var acoes = mock(AcaoRepository.class); var historicos = mock(HistoricoCotacaoRepository.class);
        var cotacoes = mock(CotacaoFacade.class); var ativos = mock(AtivoCarteiraRepository.class); var snapshots = mock(PortfolioSnapshotService.class);
        when(acoes.findById(2L)).thenReturn(Optional.empty());
        var service = new CotacaoRefreshService(acoes, historicos, cotacoes, ativos, snapshots);
        assertThatThrownBy(() -> service.atualizar(2L)).isInstanceOf(ResourceNotFoundException.class);
        Acao acao = new Acao(); acao.setId(1L); acao.setTicker("PETR4"); acao.setMercado(Mercado.BRASIL);
        var time = OffsetDateTime.parse("2026-09-01T12:00:00Z");
        when(acoes.findById(1L)).thenReturn(Optional.of(acao));
        when(cotacoes.buscarCotacao(any(), any())).thenReturn(new CotacaoConsulta("PETR4", "P", Mercado.BRASIL, Moeda.BRL, BigDecimal.ONE, time, null, null, "BR", null, null));
        when(historicos.existsByAcaoIdAndDataHoraCotacao(1L, time)).thenReturn(true);
        when(ativos.findCarteiraIdsByAcaoId(1L)).thenReturn(List.of());
        when(acoes.save(acao)).thenReturn(acao);
        service.atualizar(1L);
        verify(historicos, never()).save(any());
    }
}
