package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.OrdemServicoResponse;
import com.cyclemotors.erp.application.ordemservico.dto.RegistrarDiagnosticoRequest;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class RegistrarDiagnosticoUseCase {

    private final OrdemServicoRepository repository;

    public RegistrarDiagnosticoUseCase(OrdemServicoRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public OrdemServicoResponse execute(UUID osId, RegistrarDiagnosticoRequest req) {
        var os = repository.findById(osId)
                .orElseThrow(() -> new IllegalArgumentException("OS nao encontrada: " + osId));

        if (os.getStatus().name().equals("ABERTA")) {
            os.iniciarAnalise();
        }

        os.registrarDiagnostico(req.diagnostico(), req.mecanicoId());

        if (req.previsaoEntrega() != null) {
            os.definirPrevisaoEntrega(req.previsaoEntrega());
        }

        return OrdemServicoMapper.toResponse(repository.save(os));
    }
}
