package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.OrdemServicoResponse;
import com.cyclemotors.erp.domain.ordemservico.OrdemServico;

public final class OrdemServicoMapper {
    private OrdemServicoMapper() {}

    public static OrdemServicoResponse toResponse(OrdemServico os) {
        var servicos = os.getItensServico().stream()
                .map(i -> new OrdemServicoResponse.ItemServicoResponse(
                        i.getId(), i.getDescricao(), i.getValorUnitario(),
                        i.getQuantidade(), i.getSubtotal()))
                .toList();

        var pecas = os.getItensPeca().stream()
                .map(i -> new OrdemServicoResponse.ItemPecaResponse(
                        i.getId(), i.getPecaId(), i.getDescricao(), i.getValorUnitario(),
                        i.getQuantidade(), i.getSubtotal()))
                .toList();

        return new OrdemServicoResponse(
                os.getId(),
                os.getClienteId(),
                os.getMotoId(),
                os.getMecanicoId(),
                os.getQueixaCliente(),
                os.getDiagnostico(),
                os.getMotivoReprovacao(),
                os.getStatus(),
                os.getValorServicos(),
                os.getValorPecas(),
                os.getValorTotal(),
                os.getPrevisaoEntrega(),
                os.getCriadaEm(),
                os.getAtualizadaEm(),
                os.getFinalizadaEm(),
                os.getEntregueEm(),
                servicos,
                pecas
        );
    }
}
