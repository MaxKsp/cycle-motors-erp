package com.cyclemotors.erp.infrastructure.persistence.ordemservico;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "itens_peca")
public class ItemPecaJpaEntity {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "os_id", nullable = false)
    private OrdemServicoJpaEntity os;

    @Column(name = "peca_id", nullable = false)
    private UUID pecaId;

    @Column(nullable = false)
    private String descricao;

    @Column(name = "valor_unitario", nullable = false)
    private BigDecimal valorUnitario;

    @Column(nullable = false)
    private Integer quantidade;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public OrdemServicoJpaEntity getOs() { return os; }
    public void setOs(OrdemServicoJpaEntity os) { this.os = os; }
    public UUID getPecaId() { return pecaId; }
    public void setPecaId(UUID pecaId) { this.pecaId = pecaId; }
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    public BigDecimal getValorUnitario() { return valorUnitario; }
    public void setValorUnitario(BigDecimal valorUnitario) { this.valorUnitario = valorUnitario; }
    public Integer getQuantidade() { return quantidade; }
    public void setQuantidade(Integer quantidade) { this.quantidade = quantidade; }
}
