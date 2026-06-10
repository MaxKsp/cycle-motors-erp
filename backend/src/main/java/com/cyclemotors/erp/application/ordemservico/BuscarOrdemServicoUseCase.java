package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.OrdemServicoResponse;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class BuscarOrdemServicoUseCase {

    private final OrdemServicoRepository repository;

    public BuscarOrdemServicoUseCase(OrdemServicoRepository repository) {
        this.repository = repository;
    }

    public OrdemServicoResponse porId(UUID id) {
        return repository.findById(id)
                .map(OrdemServicoMapper::toResponse)
                .orElseThrow(() -> new IllegalArgumentException("OS nao encontrada: " + id));
    }

    public List<OrdemServicoResponse> porCliente(UUID clienteId) {
        return repository.findByClienteId(clienteId).stream()
                .map(OrdemServicoMapper::toResponse)
                .toList();
    }

    public List<OrdemServicoResponse> porMoto(UUID motoId) {
        return repository.findByMotoId(motoId).stream()
                .map(OrdemServicoMapper::toResponse)
                .toList();
    }

    public List<OrdemServicoResponse> todas() {
        return repository.findAll().stream()
                .map(OrdemServicoMapper::toResponse)
                .toList();
    }

    public List<OrdemServicoResponse> porMecanico(UUID mecanicoId) {
        return repository.findByMecanicoId(mecanicoId).stream()
                .map(OrdemServicoMapper::toResponse)
                .toList();
    }
}
