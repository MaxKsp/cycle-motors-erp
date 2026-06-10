package com.cyclemotors.erp.application.ordemservico.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CriarOrdemServicoRequest(
        @NotNull(message = "clienteId e obrigatorio")
        UUID clienteId,

        @NotNull(message = "motoId e obrigatorio")
        UUID motoId,

        @NotBlank(message = "Queixa do cliente e obrigatoria")
        String queixaCliente
) {}
