package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.CriarOrdemServicoRequest;
import com.cyclemotors.erp.domain.cliente.Cliente;
import com.cyclemotors.erp.domain.cliente.ClienteRepository;
import com.cyclemotors.erp.domain.moto.Moto;
import com.cyclemotors.erp.domain.moto.MotoRepository;
import com.cyclemotors.erp.domain.ordemservico.OrdemServico;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("CriarOrdemServicoUseCase")
class CriarOrdemServicoUseCaseTest {

    @Mock ClienteRepository clienteRepository;
    @Mock MotoRepository    motoRepository;
    @Mock OrdemServicoRepository ordemServicoRepository;

    @InjectMocks CriarOrdemServicoUseCase useCase;

    private UUID clienteId;
    private UUID motoId;

    @BeforeEach
    void setUp() {
        clienteId = UUID.randomUUID();
        motoId    = UUID.randomUUID();
    }

    @Test
    @DisplayName("deve criar OS quando dados válidos")
    void deveCriarOsComSucesso() {
        var cliente = mock(Cliente.class);
        var moto    = mock(Moto.class);
        when(moto.getClienteId()).thenReturn(clienteId);

        when(clienteRepository.findById(clienteId)).thenReturn(Optional.of(cliente));
        when(motoRepository.findById(motoId)).thenReturn(Optional.of(moto));
        when(ordemServicoRepository.existsOsAtivaPorMoto(motoId)).thenReturn(false);
        when(ordemServicoRepository.save(any(OrdemServico.class)))
            .thenAnswer(inv -> inv.getArgument(0));

        var req = new CriarOrdemServicoRequest(clienteId, motoId, "Barulho no motor");
        var resultado = useCase.execute(req);

        assertThat(resultado).isNotNull();
        assertThat(resultado.queixaCliente()).isEqualTo("Barulho no motor");
        verify(ordemServicoRepository).save(any(OrdemServico.class));
    }

    @Test
    @DisplayName("deve lançar exceção quando cliente não encontrado")
    void deveLancarExcecaoClienteNaoEncontrado() {
        when(clienteRepository.findById(clienteId)).thenReturn(Optional.empty());

        var req = new CriarOrdemServicoRequest(clienteId, motoId, "Queixa");

        assertThatThrownBy(() -> useCase.execute(req))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("Cliente nao encontrado");

        verifyNoInteractions(ordemServicoRepository);
    }

    @Test
    @DisplayName("deve lançar exceção quando moto já tem OS ativa")
    void deveLancarExcecaoMotoComOsAtiva() {
        var cliente = mock(Cliente.class);
        var moto    = mock(Moto.class);
        when(moto.getClienteId()).thenReturn(clienteId);

        when(clienteRepository.findById(clienteId)).thenReturn(Optional.of(cliente));
        when(motoRepository.findById(motoId)).thenReturn(Optional.of(moto));
        when(ordemServicoRepository.existsOsAtivaPorMoto(motoId)).thenReturn(true);

        var req = new CriarOrdemServicoRequest(clienteId, motoId, "Queixa");

        assertThatThrownBy(() -> useCase.execute(req))
            .isInstanceOf(IllegalStateException.class)
            .hasMessageContaining("ja possui uma OS ativa");

        verify(ordemServicoRepository, never()).save(any());
    }

    @Test
    @DisplayName("deve lançar exceção quando moto não pertence ao cliente")
    void deveLancarExcecaoMotoDeOutroCliente() {
        var cliente = mock(Cliente.class);
        var moto    = mock(Moto.class);
        when(moto.getClienteId()).thenReturn(UUID.randomUUID()); // outro cliente

        when(clienteRepository.findById(clienteId)).thenReturn(Optional.of(cliente));
        when(motoRepository.findById(motoId)).thenReturn(Optional.of(moto));

        var req = new CriarOrdemServicoRequest(clienteId, motoId, "Queixa");

        assertThatThrownBy(() -> useCase.execute(req))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("nao pertence");
    }
}
