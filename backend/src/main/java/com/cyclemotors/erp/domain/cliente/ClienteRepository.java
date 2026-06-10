package com.cyclemotors.erp.domain.cliente;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ClienteRepository {
    Cliente save(Cliente cliente);
    Optional<Cliente> findById(UUID id);
    Optional<Cliente> findByUsuarioId(UUID usuarioId);
    Optional<Cliente> findByCpf(String cpf);
    List<Cliente> findAll();
}
