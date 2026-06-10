package com.cyclemotors.erp.application.ordemservico.dto;

import com.cyclemotors.erp.domain.ordemservico.StatusOrdemServico;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record OrdemServicoResponse(
        UUID id,
        UUID clienteId,
        UUID motoId,
        UUID mecanicoId,
        String queixaCliente,
        String diagnostico,
        String motivoReprovacao,
        StatusOrdemServico status,
        BigDecimal valorServicos,
        BigDecimal valorPecas,
        BigDecimal valorTotal,
        LocalDate previsaoEntrega,
        LocalDateTime criadaEm,
        LocalDateTime atualizadaEm,
        LocalDateTime finalizadaEm,
        LocalDateTime entregueEm,
        List<ItemServicoResponse> itensServico,
        List<ItemPecaResponse> itensPeca
) {
    public record ItemServicoResponse(UUID id, String descricao, BigDecimal valorUnitario,
                                      Integer quantidade, BigDecimal subtotal) {}

    public record ItemPecaResponse(UUID id, UUID pecaId, String descricao, BigDecimal valorUnitario,
                                   Integer quantidade, BigDecimal subtotal) {}
}
