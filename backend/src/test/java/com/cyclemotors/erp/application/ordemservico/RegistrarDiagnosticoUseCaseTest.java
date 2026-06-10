package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.RegistrarDiagnosticoRequest;
import com.cyclemotors.erp.domain.ordemservico.OrdemServico;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import com.cyclemotors.erp.domain.ordemservico.StatusOrdemServico;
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
@DisplayName("RegistrarDiagnosticoUseCase")
class RegistrarDiagnosticoUseCaseTest {

    @Mock OrdemServicoRepository repository;
    @InjectMocks RegistrarDiagnosticoUseCase useCase;

    @Test
    @DisplayName("deve registrar diagnóstico e mover OS ABERTA para AGUARDANDO_APROVACAO")
    void deveRegistrarDiagnosticoAPartirDeAberta() {
        var osId = UUID.randomUUID();
        var mecanicoId = UUID.randomUUID();
        var os = new OrdemServico(UUID.randomUUID(), UUID.randomUUID(), "Barulho no motor");

        when(repository.findById(osId)).thenReturn(Optional.of(os));
        when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var req = new RegistrarDiagnosticoRequest("Troca de pastilhas de freio", mecanicoId, LocalDate.now().plusDays(3));
        var resultado = useCase.execute(osId, req);

        assertThat(resultado.status()).isEqualTo(StatusOrdemServico.AGUARDANDO_APROVACAO);
        assertThat(resultado.diagnostico()).isEqualTo("Troca de pastilhas de freio");
        assertThat(resultado.previsaoEntrega()).isEqualTo(LocalDate.now().plusDays(3));
        verify(repository).save(os);
    }

    @Test
    @DisplayName("deve lançar exceção quando OS não encontrada")
    void deveLancarExcecaoOsNaoEncontrada() {
        var osId = UUID.randomUUID();
        when(repository.findById(osId)).thenReturn(Optional.empty());

        var req = new RegistrarDiagnosticoRequest("Diagnóstico", UUID.randomUUID(), null);

        assertThatThrownBy(() -> useCase.execute(osId, req))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("OS nao encontrada");

        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("não deve permitir diagnóstico em OS cancelada")
    void naoDevePermitirDiagnosticoEmOsCancelada() {
        var osId = UUID.randomUUID();
        var os = new OrdemServico(UUID.randomUUID(), UUID.randomUUID(), "Queixa");
        os.cancelar();

        when(repository.findById(osId)).thenReturn(Optional.of(os));

        var req = new RegistrarDiagnosticoRequest("Diagnóstico", UUID.randomUUID(), null);

        assertThatThrownBy(() -> useCase.execute(osId, req))
            .isInstanceOf(IllegalStateException.class);

        verify(repository, never()).save(any());
    }
}
