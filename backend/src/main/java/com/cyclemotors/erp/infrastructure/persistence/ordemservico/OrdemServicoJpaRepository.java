package com.cyclemotors.erp.infrastructure.persistence.ordemservico;

import com.cyclemotors.erp.domain.ordemservico.StatusOrdemServico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface OrdemServicoJpaRepository extends JpaRepository<OrdemServicoJpaEntity, UUID> {
    List<OrdemServicoJpaEntity> findByClienteId(UUID clienteId);
    List<OrdemServicoJpaEntity> findByMotoId(UUID motoId);
    List<OrdemServicoJpaEntity> findByStatus(StatusOrdemServico status);
    List<OrdemServicoJpaEntity> findByMecanicoId(UUID mecanicoId);

    @Query("""
        SELECT COUNT(o) FROM OrdemServicoJpaEntity o
        WHERE o.mecanicoId = :mecanicoId
        AND o.status NOT IN ('FINALIZADA', 'ENTREGUE', 'CANCELADA')
    """)
    long countAtivasByMecanicoId(@Param("mecanicoId") UUID mecanicoId);

    @Query("""
        SELECT COUNT(o) > 0 FROM OrdemServicoJpaEntity o
        WHERE o.motoId = :motoId
        AND o.status NOT IN ('FINALIZADA', 'ENTREGUE', 'CANCELADA')
    """)
    boolean existsOsAtivaPorMoto(@Param("motoId") UUID motoId);
}
