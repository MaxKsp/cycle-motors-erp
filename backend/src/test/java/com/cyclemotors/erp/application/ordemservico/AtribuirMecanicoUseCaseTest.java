package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.domain.ordemservico.OrdemServico;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AtribuirMecanicoUseCase")
class AtribuirMecanicoUseCaseTest {

    @Mock OrdemServicoRepository repository;
    @InjectMocks AtribuirMecanicoUseCase useCase;

    @Test
    @DisplayName("deve definir prazo D+2 quando mecânico não tem fila")
    void deveDefinirPrazoSemFila() {
        var osId = UUID.randomUUID();
        var mecanicoId = UUID.randomUUID();
        var os = new OrdemServico(UUID.randomUUID(), UUID.randomUUID(), "Queixa");

        when(repository.findById(osId)).thenReturn(Optional.of(os));
        when(repository.countAtivasByMecanicoId(mecanicoId)).thenReturn(0L);
        when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var resultado = useCase.execute(osId, mecanicoId);

        assertThat(resultado.previsaoEntrega()).isEqualTo(LocalDate.now().plusDays(2));
        verify(repository).save(os);
    }

    @Test
    @DisplayName("deve aumentar o prazo proporcionalmente à fila do mecânico")
    void deveAumentarPrazoComFila() {
        var osId = UUID.randomUUID();
        var mecanicoId = UUID.randomUUID();
        var os = new OrdemServico(UUID.randomUUID(), UUID.randomUUID(), "Queixa");

        when(repository.findById(osId)).thenReturn(Optional.of(os));
        when(repository.countAtivasByMecanicoId(mecanicoId)).thenReturn(3L);
        when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var resultado = useCase.execute(osId, mecanicoId);

        // fila*1dia + 1 buffer = 4 dias
        assertThat(resultado.previsaoEntrega()).isEqualTo(LocalDate.now().plusDays(4));
    }

    @Test
    @DisplayName("deve lançar exceção quando OS não encontrada")
    void deveLancarExcecaoOsNaoEncontrada() {
        var osId = UUID.randomUUID();
        when(repository.findById(osId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> useCase.execute(osId, UUID.randomUUID()))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("OS nao encontrada");

        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("prazoSugerido deve calcular sem persistir alterações")
    void prazoSugeridoNaoPersiste() {
        var mecanicoId = UUID.randomUUID();
        when(repository.countAtivasByMecanicoId(mecanicoId)).thenReturn(1L);

        var prazo = useCase.prazoSugerido(mecanicoId);

        assertThat(prazo).isEqualTo(LocalDate.now().plusDays(2));
        verify(repository, never()).save(any());
        verify(repository, never()).findById(any());
    }
}
