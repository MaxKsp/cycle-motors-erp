package com.cyclemotors.erp.infrastructure.persistence.peca;

import com.cyclemotors.erp.domain.peca.Peca;
import com.cyclemotors.erp.domain.peca.PecaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class PecaRepositoryImpl implements PecaRepository {

    private final PecaJpaRepository jpa;

    public PecaRepositoryImpl(PecaJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public Peca save(Peca peca) {
        return toDomain(jpa.save(toEntity(peca)));
    }

    @Override
    public Optional<Peca> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public Optional<Peca> findByCodigo(String codigo) {
        return jpa.findByCodigo(codigo).map(this::toDomain);
    }

    @Override
    public List<Peca> findAll() {
        return jpa.findAll().stream().map(this::toDomain).toList();
    }

    @Override
    public List<Peca> findEstoqueBaixo() {
        return jpa.findEstoqueBaixo().stream().map(this::toDomain).toList();
    }

    private PecaJpaEntity toEntity(Peca p) {
        var e = new PecaJpaEntity();
        e.setId(p.getId());
        e.setNome(p.getNome());
        e.setCodigo(p.getCodigo());
        e.setCategoria(p.getCategoria());
        e.setUnidade(p.getUnidade());
        e.setValorUnitario(p.getValorUnitario());
        e.setEstoqueAtual(p.getEstoqueAtual());
        e.setEstoqueMinimo(p.getEstoqueMinimo());
        e.setAtiva(p.isAtiva());
        return e;
    }

    private Peca toDomain(PecaJpaEntity e) {
        var p = new Peca(e.getId(), e.getNome(), e.getCodigo(), e.getCategoria(), e.getUnidade(),
                e.getValorUnitario(), e.getEstoqueAtual(), e.getEstoqueMinimo());
        if (!e.isAtiva()) p.desativar();
        return p;
    }
}
