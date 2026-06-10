package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.CriarOrdemServicoRequest;
import com.cyclemotors.erp.application.ordemservico.dto.OrdemServicoResponse;
import com.cyclemotors.erp.domain.cliente.ClienteRepository;
import com.cyclemotors.erp.domain.moto.MotoRepository;
import com.cyclemotors.erp.domain.ordemservico.OrdemServico;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CriarOrdemServicoUseCase {

    private final ClienteRepository clienteRepository;
    private final MotoRepository motoRepository;
    private final OrdemServicoRepository ordemServicoRepository;

    public CriarOrdemServicoUseCase(ClienteRepository clienteRepository,
                                    MotoRepository motoRepository,
                                    OrdemServicoRepository ordemServicoRepository) {
        this.clienteRepository = clienteRepository;
        this.motoRepository = motoRepository;
        this.ordemServicoRepository = ordemServicoRepository;
    }

    @Transactional
    public OrdemServicoResponse execute(CriarOrdemServicoRequest req) {
        clienteRepository.findById(req.clienteId())
                .orElseThrow(() -> new IllegalArgumentException("Cliente nao encontrado: " + req.clienteId()));

        var moto = motoRepository.findById(req.motoId())
                .orElseThrow(() -> new IllegalArgumentException("Moto nao encontrada: " + req.motoId()));

        if (!moto.getClienteId().equals(req.clienteId()))
            throw new IllegalArgumentException("Moto nao pertence a este cliente");

        if (ordemServicoRepository.existsOsAtivaPorMoto(req.motoId()))
            throw new IllegalStateException("Esta moto ja possui uma OS ativa");

        var os = new OrdemServico(req.clienteId(), req.motoId(), req.queixaCliente());
        return OrdemServicoMapper.toResponse(ordemServicoRepository.save(os));
    }
}
