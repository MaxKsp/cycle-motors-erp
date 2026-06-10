package com.cyclemotors.erp.infrastructure.persistence.ordemservico;

import com.cyclemotors.erp.domain.ordemservico.ItemPeca;
import com.cyclemotors.erp.domain.ordemservico.ItemServico;
import com.cyclemotors.erp.domain.ordemservico.OrdemServico;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import com.cyclemotors.erp.domain.ordemservico.StatusOrdemServico;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class OrdemServicoRepositoryImpl implements OrdemServicoRepository {

    private final OrdemServicoJpaRepository jpa;

    public OrdemServicoRepositoryImpl(OrdemServicoJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public OrdemServico save(OrdemServico os) {
        OrdemServicoJpaEntity entity = toEntity(os);
        OrdemServicoJpaEntity saved = jpa.save(entity);
        return toDomain(saved);
    }

    @Override
    public Optional<OrdemServico> findById(UUID id) {
        return jpa.findById(id).map(this::toDomain);
    }

    @Override
    public List<OrdemServico> findByClienteId(UUID clienteId) {
        return jpa.findByClienteId(clienteId).stream().map(this::toDomain).toList();
    }

    @Override
    public List<OrdemServico> findByMotoId(UUID motoId) {
        return jpa.findByMotoId(motoId).stream().map(this::toDomain).toList();
    }

    @Override
    public List<OrdemServico> findByStatus(StatusOrdemServico status) {
        return jpa.findByStatus(status).stream().map(this::toDomain).toList();
    }

    @Override
    public List<OrdemServico> findAll() {
        return jpa.findAll().stream().map(this::toDomain).toList();
    }

    @Override
    public List<OrdemServico> findByMecanicoId(UUID mecanicoId) {
        return jpa.findByMecanicoId(mecanicoId).stream().map(this::toDomain).toList();
    }

    @Override
    public long countAtivasByMecanicoId(UUID mecanicoId) {
        return jpa.countAtivasByMecanicoId(mecanicoId);
    }

    @Override
    public boolean existsOsAtivaPorMoto(UUID motoId) {
        return jpa.existsOsAtivaPorMoto(motoId);
    }

    // ── Mapeamentos ────────────────────────────────────────────────────────────

    private OrdemServicoJpaEntity toEntity(OrdemServico os) {
        var e = new OrdemServicoJpaEntity();
        e.setId(os.getId());
        e.setClienteId(os.getClienteId());
        e.setMotoId(os.getMotoId());
        e.setMecanicoId(os.getMecanicoId());
        e.setQueixaCliente(os.getQueixaCliente());
        e.setDiagnostico(os.getDiagnostico());
        e.setMotivoReprovacao(os.getMotivoReprovacao());
        e.setStatus(os.getStatus());
        e.setPrevisaoEntrega(os.getPrevisaoEntrega());
        e.setCriadaEm(os.getCriadaEm());
        e.setAtualizadaEm(os.getAtualizadaEm());
        e.setFinalizadaEm(os.getFinalizadaEm());
        e.setEntregueEm(os.getEntregueEm());

        // Itens de serviço
        var itensServico = os.getItensServico().stream().map(i -> {
            var ie = new ItemServicoJpaEntity();
            ie.setId(i.getId());
            ie.setOs(e);
            ie.setDescricao(i.getDescricao());
            ie.setValorUnitario(i.getValorUnitario());
            ie.setQuantidade(i.getQuantidade());
            return ie;
        }).toList();
        e.getItensServico().clear();
        e.getItensServico().addAll(itensServico);

        // Itens de peça
        var itensPeca = os.getItensPeca().stream().map(i -> {
            var ip = new ItemPecaJpaEntity();
            ip.setId(i.getId());
            ip.setOs(e);
            ip.setPecaId(i.getPecaId());
            ip.setDescricao(i.getDescricao());
            ip.setValorUnitario(i.getValorUnitario());
            ip.setQuantidade(i.getQuantidade());
            return ip;
        }).toList();
        e.getItensPeca().clear();
        e.getItensPeca().addAll(itensPeca);

        return e;
    }

    private OrdemServico toDomain(OrdemServicoJpaEntity e) {
        var os = new OrdemServico(
                e.getId(), e.getClienteId(), e.getMotoId(), e.getMecanicoId(),
                e.getQueixaCliente(), e.getDiagnostico(), e.getMotivoReprovacao(),
                e.getStatus(), e.getPrevisaoEntrega(),
                e.getCriadaEm(), e.getAtualizadaEm(), e.getFinalizadaEm(), e.getEntregueEm()
        );

        e.getItensServico().forEach(i ->
                os.adicionarItemServico(new ItemServico(i.getId(), i.getDescricao(),
                        i.getValorUnitario(), i.getQuantidade()))
        );

        e.getItensPeca().forEach(i ->
                os.adicionarItemPeca(new ItemPeca(i.getId(), i.getPecaId(), i.getDescricao(),
                        i.getValorUnitario(), i.getQuantidade()))
        );

        return os;
    }
}
