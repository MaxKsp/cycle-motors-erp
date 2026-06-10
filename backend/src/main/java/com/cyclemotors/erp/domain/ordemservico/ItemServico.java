package com.cyclemotors.erp.domain.ordemservico;

import java.math.BigDecimal;
import java.util.UUID;

public class ItemServico {
    private final UUID id;
    private final String descricao;
    private final BigDecimal valorUnitario;
    private final Integer quantidade;

    public ItemServico(UUID id, String descricao, BigDecimal valorUnitario, Integer quantidade) {
        if (descricao == null || descricao.isBlank())
            throw new IllegalArgumentException("Descricao do servico e obrigatoria");
        if (valorUnitario == null || valorUnitario.compareTo(BigDecimal.ZERO) < 0)
            throw new IllegalArgumentException("Valor do servico nao pode ser negativo");
        if (quantidade == null || quantidade < 1)
            throw new IllegalArgumentException("Quantidade deve ser ao menos 1");

        this.id = id == null ? UUID.randomUUID() : id;
        this.descricao = descricao;
        this.valorUnitario = valorUnitario;
        this.quantidade = quantidade;
    }

    public BigDecimal getSubtotal() {
        return valorUnitario.multiply(BigDecimal.valueOf(quantidade));
    }

    public UUID getId() { return id; }
    public String getDescricao() { return descricao; }
    public BigDecimal getValorUnitario() { return valorUnitario; }
    public Integer getQuantidade() { return quantidade; }
}
