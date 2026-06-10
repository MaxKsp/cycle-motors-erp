package com.cyclemotors.erp.application.ordemservico.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;
import java.util.UUID;

public record RegistrarDiagnosticoRequest(
        @NotBlank(message = "Diagnostico e obrigatorio")
        String diagnostico,

        UUID mecanicoId,

        LocalDate previsaoEntrega
) {}
