package com.cyclemotors.erp.domain.ordemservico;

import java.math.BigDecimal;
import java.util.UUID;

public class ItemPeca {
    private final UUID id;
    private final UUID pecaId;
    private final String descricao;
    private final BigDecimal valorUnitario;
    private final Integer quantidade;

    public ItemPeca(UUID id, UUID pecaId, String descricao, BigDecimal valorUnitario, Integer quantidade) {
        if (pecaId == null)
            throw new IllegalArgumentException("ID da peca e obrigatorio");
        if (descricao == null || descricao.isBlank())
            throw new IllegalArgumentException("Descricao da peca e obrigatoria");
        if (valorUnitario == null || valorUnitario.compareTo(BigDecimal.ZERO) < 0)
            throw new IllegalArgumentException("Valor da peca nao pode ser negativo");
        if (quantidade == null || quantidade < 1)
            throw new IllegalArgumentException("Quantidade deve ser ao menos 1");

        this.id = id == null ? UUID.randomUUID() : id;
        this.pecaId = pecaId;
        this.descricao = descricao;
        this.valorUnitario = valorUnitario;
        this.quantidade = quantidade;
    }

    public BigDecimal getSubtotal() {
        return valorUnitario.multiply(BigDecimal.valueOf(quantidade));
    }

    public UUID getId() { return id; }
    public UUID getPecaId() { return pecaId; }
    public String getDescricao() { return descricao; }
    public BigDecimal getValorUnitario() { return valorUnitario; }
    public Integer getQuantidade() { return quantidade; }
}
