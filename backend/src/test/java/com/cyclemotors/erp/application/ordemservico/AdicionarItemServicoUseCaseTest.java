package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.AdicionarItemServicoRequest;
import com.cyclemotors.erp.domain.ordemservico.OrdemServico;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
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
@DisplayName("AdicionarItemServicoUseCase")
class AdicionarItemServicoUseCaseTest {

    @Mock OrdemServicoRepository repository;
    @InjectMocks AdicionarItemServicoUseCase useCase;

    @Test
    @DisplayName("deve adicionar item de serviço à OS")
    void deveAdicionarItemServico() {
        var osId = UUID.randomUUID();
        var clienteId = UUID.randomUUID();
        var motoId    = UUID.randomUUID();
        var os = new OrdemServico(clienteId, motoId, "Queixa");

        when(repository.findById(osId)).thenReturn(Optional.of(os));
        when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var req = new AdicionarItemServicoRequest("Troca de óleo", BigDecimal.valueOf(120.00), 1);
        var resultado = useCase.execute(osId, req);

        assertThat(resultado.itensServico()).hasSize(1);
        assertThat(resultado.itensServico().get(0).descricao()).isEqualTo("Troca de óleo");
    }

    @Test
    @DisplayName("deve lançar exceção quando OS não encontrada")
    void deveLancarExcecaoOsNaoEncontrada() {
        var osId = UUID.randomUUID();
        when(repository.findById(osId)).thenReturn(Optional.empty());

        var req = new AdicionarItemServicoRequest("Serviço", BigDecimal.ONE, 1);

        assertThatThrownBy(() -> useCase.execute(osId, req))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("OS nao encontrada");

        verify(repository, never()).save(any());
    }
}
