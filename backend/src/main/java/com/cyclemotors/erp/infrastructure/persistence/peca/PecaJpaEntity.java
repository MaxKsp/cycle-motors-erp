package com.cyclemotors.erp.infrastructure.persistence.peca;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "pecas")
public class PecaJpaEntity {

    @Id
    private UUID id;

    @Column(nullable = false, length = 200)
    private String nome;

    @Column(unique = true, length = 50)
    private String codigo;

    @Column(length = 100)
    private String categoria;

    @Column(length = 10)
    private String unidade = "UN";

    @Column(name = "valor_unitario", nullable = false, precision = 10, scale = 2)
    private BigDecimal valorUnitario;

    @Column(name = "estoque_atual", nullable = false)
    private int estoqueAtual;

    @Column(name = "estoque_minimo", nullable = false)
    private int estoqueMinimo;

    @Column(nullable = false)
    private boolean ativa = true;

    public UUID getId()                        { return id; }
    public void setId(UUID id)                 { this.id = id; }
    public String getNome()                    { return nome; }
    public void setNome(String v)              { this.nome = v; }
    public String getCodigo()                  { return codigo; }
    public void setCodigo(String v)            { this.codigo = v; }
    public String getCategoria()               { return categoria; }
    public void setCategoria(String v)         { this.categoria = v; }
    public String getUnidade()                 { return unidade; }
    public void setUnidade(String v)           { this.unidade = v; }
    public BigDecimal getValorUnitario()       { return valorUnitario; }
    public void setValorUnitario(BigDecimal v) { this.valorUnitario = v; }
    public int getEstoqueAtual()               { return estoqueAtual; }
    public void setEstoqueAtual(int v)         { this.estoqueAtual = v; }
    public int getEstoqueMinimo()              { return estoqueMinimo; }
    public void setEstoqueMinimo(int v)        { this.estoqueMinimo = v; }
    public boolean isAtiva()                   { return ativa; }
    public void setAtiva(boolean v)            { this.ativa = v; }
}
