package com.cyclemotors.erp.domain.anuncio;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AnuncioRepository {
    Anuncio save(Anuncio anuncio);
    Optional<Anuncio> findById(UUID id);
    List<Anuncio> findAllAtivos();
    List<Anuncio> findAll();
    void deleteById(UUID id);
}
