package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.AdicionarItemPecaRequest;
import com.cyclemotors.erp.application.ordemservico.dto.OrdemServicoResponse;
import com.cyclemotors.erp.domain.ordemservico.ItemPeca;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import com.cyclemotors.erp.domain.peca.PecaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AdicionarItemPecaUseCase {

    private final OrdemServicoRepository osRepository;
    private final PecaRepository         pecaRepository;

    public AdicionarItemPecaUseCase(OrdemServicoRepository osRepository,
                                    PecaRepository pecaRepository) {
        this.osRepository   = osRepository;
        this.pecaRepository = pecaRepository;
    }

    @Transactional
    public OrdemServicoResponse execute(UUID osId, AdicionarItemPecaRequest req) {
        var os = osRepository.findById(osId)
                .orElseThrow(() -> new IllegalArgumentException("OS não encontrada: " + osId));

        var peca = pecaRepository.findById(req.pecaId())
                .orElseThrow(() -> new IllegalArgumentException("Peça não encontrada: " + req.pecaId()));

        // Baixa automática no estoque
        peca.ajustarEstoque(-req.quantidade());
        pecaRepository.save(peca);

        // Adiciona item na OS
        var item = new ItemPeca(null, req.pecaId(), peca.getNome(), req.valorUnitario(), req.quantidade());
        os.adicionarItemPeca(item);

        return OrdemServicoMapper.toResponse(osRepository.save(os));
    }
}
