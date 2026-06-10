package com.cyclemotors.erp.infrastructure.persistence.cliente;

import com.cyclemotors.erp.domain.cliente.Cliente;
import com.cyclemotors.erp.domain.cliente.ClienteRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class ClienteRepositoryImpl implements ClienteRepository {

    private final ClienteJpaRepository jpa;

    public ClienteRepositoryImpl(ClienteJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public Cliente save(Cliente c) {
        return toDomain(jpa.save(toEntity(c)));
    }

    @Override
    public Optional<Cliente> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public Optional<Cliente> findByUsuarioId(UUID usuarioId) {
        return jpa.findByUsuarioId(usuarioId).map(this::toDomain);
    }

    @Override
    public Optional<Cliente> findByCpf(String cpf) {
        return jpa.findByCpf(cpf).map(this::toDomain);
    }

    @Override
    public List<Cliente> findAll() {
        return jpa.findAll().stream().map(this::toDomain).toList();
    }

    private ClienteJpaEntity toEntity(Cliente c) {
        var e = new ClienteJpaEntity();
        e.setId(c.getId());
        e.setUsuarioId(c.getUsuarioId());
        e.setNome(c.getNome());
        e.setCpf(c.getCpf());
        e.setTelefone(c.getTelefone());
        e.setEmail(c.getEmail());
        return e;
    }

    private Cliente toDomain(ClienteJpaEntity e) {
        return new Cliente(e.getId(), e.getUsuarioId(), e.getNome(),
                e.getCpf(), e.getTelefone(), e.getEmail());
    }
}
