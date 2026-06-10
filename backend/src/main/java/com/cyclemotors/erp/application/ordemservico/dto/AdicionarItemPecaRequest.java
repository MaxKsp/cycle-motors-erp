package com.cyclemotors.erp.application.ordemservico.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.UUID;

public record AdicionarItemPecaRequest(
        @NotNull(message = "pecaId e obrigatorio")
        UUID pecaId,

        @NotNull @DecimalMin("0.0")
        BigDecimal valorUnitario,

        @NotNull @Min(1)
        Integer quantidade
) {}
