package com.cyclemotors.erp.domain.ordemservico;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.assertj.core.api.Assertions.*;

@DisplayName("OrdemServico - transições de status")
class OrdemServicoTest {

    private OrdemServico novaOS() {
        return new OrdemServico(UUID.randomUUID(), UUID.randomUUID(), "Barulho no motor");
    }

    @Test
    @DisplayName("OS criada com status ABERTA")
    void deveIniciarComoAberta() {
        var os = novaOS();
        assertThat(os.getStatus()).isEqualTo(StatusOrdemServico.ABERTA);
    }

    @Test
    @DisplayName("deve avançar: ABERTA → EM_ANALISE")
    void deveAvancarParaEmAnalise() {
        var os = novaOS();
        os.iniciarAnalise();
        assertThat(os.getStatus()).isEqualTo(StatusOrdemServico.EM_ANALISE);
    }

    @Test
    @DisplayName("deve avançar: EM_ANALISE → APROVADA → EM_EXECUCAO → FINALIZADA → ENTREGUE")
    void devePercorrerFluxoCompleto() {
        var os = novaOS();
        os.iniciarAnalise();
        os.aguardarAprovacao();
        os.aprovar();
        os.iniciarExecucao();
        os.finalizar();
        os.entregar();
        assertThat(os.getStatus()).isEqualTo(StatusOrdemServico.ENTREGUE);
        assertThat(os.getEntregueEm()).isNotNull();
    }

    @Test
    @DisplayName("deve poder cancelar em qualquer status não-final")
    void deveCancelarOsAberta() {
        var os = novaOS();
        os.cancelar();
        assertThat(os.getStatus()).isEqualTo(StatusOrdemServico.CANCELADA);
    }

    @Test
    @DisplayName("não deve permitir cancelar OS já entregue")
    void naoDeveCancelarOsEntregue() {
        var os = novaOS();
        os.iniciarAnalise();
        os.aguardarAprovacao();
        os.aprovar();
        os.iniciarExecucao();
        os.finalizar();
        os.entregar();

        assertThatThrownBy(os::cancelar)
            .isInstanceOf(IllegalStateException.class);
    }
}
