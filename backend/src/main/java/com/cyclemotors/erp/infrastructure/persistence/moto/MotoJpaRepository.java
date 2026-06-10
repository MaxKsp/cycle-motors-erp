package com.cyclemotors.erp.infrastructure.persistence.moto;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MotoJpaRepository extends JpaRepository<MotoJpaEntity, UUID> {
    List<MotoJpaEntity> findByClienteId(UUID clienteId);
    Optional<MotoJpaEntity> findByPlaca(String placa);
}
