package com.cyclemotors.erp.infrastructure.persistence.cliente;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface ClienteJpaRepository extends JpaRepository<ClienteJpaEntity, UUID> {
    Optional<ClienteJpaEntity> findByUsuarioId(UUID usuarioId);
    Optional<ClienteJpaEntity> findByCpf(String cpf);
}
