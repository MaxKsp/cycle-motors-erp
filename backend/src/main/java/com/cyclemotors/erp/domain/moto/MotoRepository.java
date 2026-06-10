package com.cyclemotors.erp.domain.moto;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MotoRepository {
    Moto save(Moto moto);
    Optional<Moto> findById(UUID id);
    List<Moto> findByClienteId(UUID clienteId);
    Optional<Moto> findByPlaca(String placa);
}
