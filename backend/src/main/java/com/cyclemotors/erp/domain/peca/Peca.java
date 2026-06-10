package com.cyclemotors.erp.domain.peca;

import java.math.BigDecimal;
import java.util.UUID;

public class Peca {

    private final UUID id;
    private String nome;
    private String codigo;
    private String categoria;
    private String unidade;
    private BigDecimal valorUnitario;
    private int estoqueAtual;
    private int estoqueMinimo;
    private boolean ativa;

    public Peca(UUID id, String nome, String codigo, String categoria, String unidade,
                BigDecimal valorUnitario, int estoqueAtual, int estoqueMinimo) {
        if (nome == null || nome.isBlank()) throw new IllegalArgumentException("Nome é obrigatório");
        if (valorUnitario == null || valorUnitario.compareTo(BigDecimal.ZERO) < 0)
            throw new IllegalArgumentException("Valor unitário inválido");

        this.id            = id == null ? UUID.randomUUID() : id;
        this.nome          = nome.trim();
        this.codigo        = codigo;
        this.categoria     = categoria;
        this.unidade       = unidade != null ? unidade : "UN";
        this.valorUnitario = valorUnitario;
        this.estoqueAtual  = Math.max(0, estoqueAtual);
        this.estoqueMinimo = Math.max(0, estoqueMinimo);
        this.ativa         = true;
    }

    public void atualizar(String nome, String codigo, String categoria, String unidade,
                          BigDecimal valorUnitario, int estoqueMinimo) {
        if (nome == null || nome.isBlank()) throw new IllegalArgumentException("Nome obrigatório");
        this.nome          = nome.trim();
        this.codigo        = codigo;
        this.categoria     = categoria;
        this.unidade       = unidade != null ? unidade : "UN";
        this.valorUnitario = valorUnitario;
        this.estoqueMinimo = Math.max(0, estoqueMinimo);
    }

    public void ajustarEstoque(int delta) {
        int novo = this.estoqueAtual + delta;
        if (novo < 0) throw new IllegalStateException("Estoque insuficiente para esta operação");
        this.estoqueAtual = novo;
    }

    public boolean estoqueBaixo() {
        return estoqueAtual <= estoqueMinimo;
    }

    public void desativar() { this.ativa = false; }

    public UUID getId()                   { return id; }
    public String getNome()               { return nome; }
    public String getCodigo()             { return codigo; }
    public String getCategoria()          { return categoria; }
    public String getUnidade()            { return unidade; }
    public BigDecimal getValorUnitario()  { return valorUnitario; }
    public int getEstoqueAtual()          { return estoqueAtual; }
    public int getEstoqueMinimo()         { return estoqueMinimo; }
    public boolean isAtiva()              { return ativa; }
}
