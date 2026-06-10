package com.cyclemotors.erp.infrastructure.persistence.anuncio;

import com.cyclemotors.erp.domain.anuncio.Anuncio;
import com.cyclemotors.erp.domain.anuncio.AnuncioRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class AnuncioRepositoryImpl implements AnuncioRepository {

    private final AnuncioJpaRepository jpa;

    public AnuncioRepositoryImpl(AnuncioJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public Anuncio save(Anuncio a) {
        return toDomain(jpa.save(toEntity(a)));
    }

    @Override
    public Optional<Anuncio> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public List<Anuncio> findAllAtivos() {
        return jpa.findByAtivoTrueOrderByCriadoEmDesc().stream().map(this::toDomain).toList();
    }

    @Override
    public List<Anuncio> findAll() {
        return jpa.findAllByOrderByCriadoEmDesc().stream().map(this::toDomain).toList();
    }

    @Override
    public void deleteById(UUID id) {
        jpa.deleteById(id);
    }

    private AnuncioJpaEntity toEntity(Anuncio a) {
        var e = new AnuncioJpaEntity();
        e.setId(a.getId());
        e.setTitulo(a.getTitulo());
        e.setDescricao(a.getDescricao());
        e.setMarca(a.getMarca());
        e.setModelo(a.getModelo());
        e.setAnoFabricacao(a.getAnoFabricacao());
        e.setAnoModelo(a.getAnoModelo());
        e.setPreco(a.getPreco());
        e.setKm(a.getKm());
        e.setCor(a.getCor());
        e.setFotoUrl(a.getFotoUrl());
        e.setAtivo(a.isAtivo());
        e.setCriadoEm(a.getCriadoEm());
        return e;
    }

    private Anuncio toDomain(AnuncioJpaEntity e) {
        return new Anuncio(
                e.getId(), e.getTitulo(), e.getDescricao(),
                e.getMarca(), e.getModelo(),
                e.getAnoFabricacao(), e.getAnoModelo(),
                e.getPreco(), e.getKm(), e.getCor(),
                e.getFotoUrl(), e.isAtivo(), e.getCriadoEm()
        );
    }
}
