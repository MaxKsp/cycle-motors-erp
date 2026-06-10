package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.AdicionarItemPecaRequest;
import com.cyclemotors.erp.domain.ordemservico.OrdemServico;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import com.cyclemotors.erp.domain.peca.Peca;
import com.cyclemotors.erp.domain.peca.PecaRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AdicionarItemPecaUseCase")
class AdicionarItemPecaUseCaseTest {

    @Mock OrdemServicoRepository osRepository;
    @Mock PecaRepository pecaRepository;
    @InjectMocks AdicionarItemPecaUseCase useCase;

    @Test
    @DisplayName("deve adicionar peça à OS e dar baixa no estoque")
    void deveAdicionarItemPecaEBaixarEstoque() {
        var osId = UUID.randomUUID();
        var pecaId = UUID.randomUUID();
        var os = new OrdemServico(UUID.randomUUID(), UUID.randomUUID(), "Queixa");
        var peca = new Peca(pecaId, "Pastilha de freio", "PF-01", "Freios", "un",
                BigDecimal.valueOf(80.00), 10, 2);

        when(osRepository.findById(osId)).thenReturn(Optional.of(os));
        when(pecaRepository.findById(pecaId)).thenReturn(Optional.of(peca));
        when(osRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var req = new AdicionarItemPecaRequest(pecaId, BigDecimal.valueOf(80.00), 2);
        var resultado = useCase.execute(osId, req);

        assertThat(resultado.itensPeca()).hasSize(1);
        assertThat(resultado.itensPeca().get(0).descricao()).isEqualTo("Pastilha de freio");
        assertThat(peca.getEstoqueAtual()).isEqualTo(8);
        verify(pecaRepository).save(peca);
        verify(osRepository).save(os);
    }

    @Test
    @DisplayName("deve lançar exceção quando OS não encontrada")
    void deveLancarExcecaoOsNaoEncontrada() {
        var osId = UUID.randomUUID();
        when(osRepository.findById(osId)).thenReturn(Optional.empty());

        var req = new AdicionarItemPecaRequest(UUID.randomUUID(), BigDecimal.TEN, 1);

        assertThatThrownBy(() -> useCase.execute(osId, req))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("OS não encontrada");

        verifyNoInteractions(pecaRepository);
    }

    @Test
    @DisplayName("deve lançar exceção quando peça não encontrada")
    void deveLancarExcecaoPecaNaoEncontrada() {
        var osId = UUID.randomUUID();
        var pecaId = UUID.randomUUID();
        var os = new OrdemServico(UUID.randomUUID(), UUID.randomUUID(), "Queixa");

        when(osRepository.findById(osId)).thenReturn(Optional.of(os));
        when(pecaRepository.findById(pecaId)).thenReturn(Optional.empty());

        var req = new AdicionarItemPecaRequest(pecaId, BigDecimal.TEN, 1);

        assertThatThrownBy(() -> useCase.execute(osId, req))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("Peça não encontrada");

        verify(osRepository, never()).save(any());
    }

    @Test
    @DisplayName("deve lançar exceção quando estoque é insuficiente")
    void deveLancarExcecaoEstoqueInsuficiente() {
        var osId = UUID.randomUUID();
        var pecaId = UUID.randomUUID();
        var os = new OrdemServico(UUID.randomUUID(), UUID.randomUUID(), "Queixa");
        var peca = new Peca(pecaId, "Pneu", "PN-01", "Rodas", "un",
                BigDecimal.valueOf(300.00), 1, 1);

        when(osRepository.findById(osId)).thenReturn(Optional.of(os));
        when(pecaRepository.findById(pecaId)).thenReturn(Optional.of(peca));

        var req = new AdicionarItemPecaRequest(pecaId, BigDecimal.valueOf(300.00), 5);

        assertThatThrownBy(() -> useCase.execute(osId, req))
            .isInstanceOf(IllegalStateException.class)
            .hasMessageContaining("Estoque insuficiente");

        verify(osRepository, never()).save(any());
    }
}
