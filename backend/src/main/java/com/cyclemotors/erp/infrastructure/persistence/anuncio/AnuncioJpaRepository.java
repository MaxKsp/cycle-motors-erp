package com.cyclemotors.erp.infrastructure.persistence.anuncio;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface AnuncioJpaRepository extends JpaRepository<AnuncioJpaEntity, UUID> {
    List<AnuncioJpaEntity> findByAtivoTrueOrderByCriadoEmDesc();
    List<AnuncioJpaEntity> findAllByOrderByCriadoEmDesc();
}
