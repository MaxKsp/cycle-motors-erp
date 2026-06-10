package com.cyclemotors.erp.infrastructure.persistence.peca;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PecaJpaRepository extends JpaRepository<PecaJpaEntity, UUID> {
    Optional<PecaJpaEntity> findByCodigo(String codigo);

    @Query("SELECT p FROM PecaJpaEntity p WHERE p.estoqueAtual <= p.estoqueMinimo AND p.ativa = true")
    List<PecaJpaEntity> findEstoqueBaixo();
}
