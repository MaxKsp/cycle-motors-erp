package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.AdicionarItemServicoRequest;
import com.cyclemotors.erp.application.ordemservico.dto.OrdemServicoResponse;
import com.cyclemotors.erp.domain.ordemservico.ItemServico;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AdicionarItemServicoUseCase {

    private final OrdemServicoRepository repository;

    public AdicionarItemServicoUseCase(OrdemServicoRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public OrdemServicoResponse execute(UUID osId, AdicionarItemServicoRequest req) {
        var os = repository.findById(osId)
                .orElseThrow(() -> new IllegalArgumentException("OS nao encontrada: " + osId));

        var item = new ItemServico(null, req.descricao(), req.valorUnitario(), req.quantidade());
        os.adicionarItemServico(item);

        return OrdemServicoMapper.toResponse(repository.save(os));
    }
}
