package com.cyclemotors.erp.infrastructure.persistence.moto;

import com.cyclemotors.erp.domain.moto.Moto;
import com.cyclemotors.erp.domain.moto.MotoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class MotoRepositoryImpl implements MotoRepository {

    private final MotoJpaRepository jpa;

    public MotoRepositoryImpl(MotoJpaRepository jpa) { this.jpa = jpa; }

    @Override
    public Moto save(Moto m) { return toDomain(jpa.save(toEntity(m))); }

    @Override
    public Optional<Moto> findById(UUID id) { return jpa.findById(id).map(this::toDomain); }

    @Override
    public List<Moto> findByClienteId(UUID clienteId) {
        return jpa.findByClienteId(clienteId).stream().map(this::toDomain).toList();
    }

    @Override
    public Optional<Moto> findByPlaca(String placa) { return jpa.findByPlaca(placa).map(this::toDomain); }

    private MotoJpaEntity toEntity(Moto m) {
        var e = new MotoJpaEntity();
        e.setId(m.getId());
        e.setClienteId(m.getClienteId());
        e.setMarca(m.getMarca());
        e.setModelo(m.getModelo());
        e.setAno(m.getAno());
        e.setAnoModelo(m.getAnoModelo());
        e.setPlaca(m.getPlaca());
        e.setChassi(m.getChassi());
        e.setCor(m.getCor());
        e.setKmAtual(m.getKmAtual());
        e.setAtiva(m.isAtiva());
        return e;
    }

    private Moto toDomain(MotoJpaEntity e) {
        return new Moto(e.getId(), e.getClienteId(), e.getMarca(), e.getModelo(),
                e.getAno(), e.getAnoModelo(), e.getPlaca(), e.getChassi(), e.getCor(), e.getKmAtual());
    }
}
