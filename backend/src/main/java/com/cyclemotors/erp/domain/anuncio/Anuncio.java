package com.cyclemotors.erp.domain.anuncio;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

public class Anuncio {

    private final UUID id;
    private String titulo;
    private String descricao;
    private String marca;
    private String modelo;
    private int anoFabricacao;
    private Integer anoModelo;
    private BigDecimal preco;
    private Integer km;
    private String cor;
    private String fotoUrl;
    private boolean ativo;
    private final LocalDateTime criadoEm;

    public Anuncio(UUID id, String titulo, String descricao, String marca, String modelo,
                   int anoFabricacao, Integer anoModelo, BigDecimal preco,
                   Integer km, String cor, String fotoUrl, boolean ativo, LocalDateTime criadoEm) {
        if (marca == null || marca.isBlank()) throw new IllegalArgumentException("Marca obrigatória");
        if (modelo == null || modelo.isBlank()) throw new IllegalArgumentException("Modelo obrigatório");
        if (preco == null || preco.compareTo(BigDecimal.ZERO) < 0)
            throw new IllegalArgumentException("Preço inválido");

        this.id            = id == null ? UUID.randomUUID() : id;
        this.titulo        = titulo != null && !titulo.isBlank() ? titulo.trim() : marca + " " + modelo;
        this.descricao     = descricao;
        this.marca         = marca.trim();
        this.modelo        = modelo.trim();
        this.anoFabricacao = anoFabricacao;
        this.anoModelo     = anoModelo;
        this.preco         = preco;
        this.km            = km;
        this.cor           = cor;
        this.fotoUrl       = fotoUrl;
        this.ativo         = ativo;
        this.criadoEm      = criadoEm != null ? criadoEm : LocalDateTime.now();
    }

    public void atualizar(String titulo, String descricao, String marca, String modelo,
                          int anoFabricacao, Integer anoModelo, BigDecimal preco,
                          Integer km, String cor, String fotoUrl) {
        this.titulo        = titulo != null && !titulo.isBlank() ? titulo.trim() : marca + " " + modelo;
        this.descricao     = descricao;
        this.marca         = marca.trim();
        this.modelo        = modelo.trim();
        this.anoFabricacao = anoFabricacao;
        this.anoModelo     = anoModelo;
        this.preco         = preco;
        this.km            = km;
        this.cor           = cor;
        this.fotoUrl       = fotoUrl;
    }

    public void desativar() { this.ativo = false; }
    public void ativar()    { this.ativo = true; }

    public UUID getId()              { return id; }
    public String getTitulo()        { return titulo; }
    public String getDescricao()     { return descricao; }
    public String getMarca()         { return marca; }
    public String getModelo()        { return modelo; }
    public int getAnoFabricacao()    { return anoFabricacao; }
    public Integer getAnoModelo()    { return anoModelo; }
    public BigDecimal getPreco()     { return preco; }
    public Integer getKm()           { return km; }
    public String getCor()           { return cor; }
    public String getFotoUrl()       { return fotoUrl; }
    public boolean isAtivo()         { return ativo; }
    public LocalDateTime getCriadoEm() { return criadoEm; }
}
