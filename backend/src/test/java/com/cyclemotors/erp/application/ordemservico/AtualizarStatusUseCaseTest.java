package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.domain.ordemservico.OrdemServico;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import com.cyclemotors.erp.domain.ordemservico.StatusOrdemServico;
import com.cyclemotors.erp.infrastructure.email.EmailService;
import com.cyclemotors.erp.infrastructure.whatsapp.WhatsAppService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AtualizarStatusUseCase")
class AtualizarStatusUseCaseTest {

    @Mock OrdemServicoRepository repository;
    @Mock EmailService emailService;
    @Mock WhatsAppService whatsAppService;
    @Mock JdbcTemplate jdbc;

    @InjectMocks AtualizarStatusUseCase useCase;

    @Test
    @DisplayName("deve avançar status e notificar cliente por email e WhatsApp")
    void deveAvancarStatusENotificarCliente() {
        var osId = UUID.randomUUID();
        var clienteId = UUID.randomUUID();
        var motoId = UUID.randomUUID();
        var os = new OrdemServico(clienteId, motoId, "Barulho no motor");

        when(repository.findById(osId)).thenReturn(Optional.of(os));
        when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        when(jdbc.queryForList(contains("FROM clientes"), eq(clienteId)))
            .thenReturn(List.of(Map.of("email", "cliente@teste.com", "nome", "Maria", "telefone", "11999998888")));
        when(jdbc.queryForList(contains("FROM motos"), eq(motoId)))
            .thenReturn(List.of(Map.of("marca", "Honda", "modelo", "CG 160")));

        var resultado = useCase.execute(osId, StatusOrdemServico.EM_ANALISE);

        assertThat(resultado.status()).isEqualTo(StatusOrdemServico.EM_ANALISE);
        verify(emailService).enviarMudancaStatus("cliente@teste.com", "Maria", osId, "EM_ANALISE");
        verify(whatsAppService).enviarMudancaStatus("11999998888", "Maria", "Honda CG 160", "EM_ANALISE", null);
    }

    @Test
    @DisplayName("não deve enviar WhatsApp quando cliente não tem telefone cadastrado")
    void naoDeveEnviarWhatsAppSemTelefone() {
        var osId = UUID.randomUUID();
        var clienteId = UUID.randomUUID();
        var motoId = UUID.randomUUID();
        var os = new OrdemServico(clienteId, motoId, "Barulho no motor");

        var clienteRow = new HashMap<String, Object>();
        clienteRow.put("email", "cliente@teste.com");
        clienteRow.put("nome", "Maria");
        clienteRow.put("telefone", null);

        when(repository.findById(osId)).thenReturn(Optional.of(os));
        when(repository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(jdbc.queryForList(contains("FROM clientes"), eq(clienteId)))
            .thenReturn(List.of(clienteRow));

        useCase.execute(osId, StatusOrdemServico.EM_ANALISE);

        verify(emailService).enviarMudancaStatus("cliente@teste.com", "Maria", osId, "EM_ANALISE");
        verifyNoInteractions(whatsAppService);
    }

    @Test
    @DisplayName("deve lançar exceção quando OS não encontrada")
    void deveLancarExcecaoOsNaoEncontrada() {
        var osId = UUID.randomUUID();
        when(repository.findById(osId)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> useCase.execute(osId, StatusOrdemServico.EM_ANALISE))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("OS nao encontrada");

        verifyNoInteractions(emailService, whatsAppService);
    }

    @Test
    @DisplayName("deve lançar exceção para transição de status não suportada")
    void deveLancarExcecaoTransicaoNaoSuportada() {
        var osId = UUID.randomUUID();
        var os = new OrdemServico(UUID.randomUUID(), UUID.randomUUID(), "Queixa");

        when(repository.findById(osId)).thenReturn(Optional.of(os));

        assertThatThrownBy(() -> useCase.execute(osId, StatusOrdemServico.ABERTA))
            .isInstanceOf(IllegalArgumentException.class)
            .hasMessageContaining("nao suportada");

        verify(repository, never()).save(any());
    }

    @Test
    @DisplayName("deve ser idempotente quando OS ja esta no status solicitado (ex.: AGUARDANDO_APROVACAO)")
    void deveSerIdempotenteQuandoJaNoStatusSolicitado() {
        var osId = UUID.randomUUID();
        var os = new OrdemServico(UUID.randomUUID(), UUID.randomUUID(), "Barulho no motor");
        os.iniciarAnalise();
        os.registrarDiagnostico("Pastilha de freio gasta", UUID.randomUUID());
        // diagnostico ja moveu a OS para AGUARDANDO_APROVACAO automaticamente

        when(repository.findById(osId)).thenReturn(Optional.of(os));

        var resultado = useCase.execute(osId, StatusOrdemServico.AGUARDANDO_APROVACAO);

        assertThat(resultado.status()).isEqualTo(StatusOrdemServico.AGUARDANDO_APROVACAO);
        verify(repository, never()).save(any());
        verifyNoInteractions(emailService, whatsAppService);
    }
}
