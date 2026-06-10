package com.cyclemotors.erp.domain.peca;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PecaRepository {
    Peca save(Peca peca);
    Optional<Peca> findById(UUID id);
    Optional<Peca> findByCodigo(String codigo);
    List<Peca> findAll();
    List<Peca> findEstoqueBaixo();
}
