package com.cyclemotors.erp.domain.ordemservico;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrdemServicoRepository {
    OrdemServico save(OrdemServico ordemServico);
    Optional<OrdemServico> findById(UUID id);
    List<OrdemServico> findByClienteId(UUID clienteId);
    List<OrdemServico> findByMotoId(UUID motoId);
    List<OrdemServico> findByStatus(StatusOrdemServico status);
    List<OrdemServico> findAll();
    List<OrdemServico> findByMecanicoId(UUID mecanicoId);
    long countAtivasByMecanicoId(UUID mecanicoId);
    boolean existsOsAtivaPorMoto(UUID motoId);
}
