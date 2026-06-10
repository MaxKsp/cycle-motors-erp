package com.cyclemotors.erp.infrastructure.persistence.anuncio;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "anuncios")
public class AnuncioJpaEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(nullable = false, length = 200)
    private String titulo;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(nullable = false, length = 100)
    private String marca;

    @Column(nullable = false, length = 100)
    private String modelo;

    @Column(name = "ano_fabricacao", nullable = false)
    private int anoFabricacao;

    @Column(name = "ano_modelo")
    private Integer anoModelo;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal preco;

    private Integer km;

    @Column(length = 60)
    private String cor;

    @Column(name = "foto_url", columnDefinition = "TEXT")
    private String fotoUrl;

    @Column(nullable = false)
    private boolean ativo = true;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm;

    @PrePersist
    void prePersist() {
        if (criadoEm == null) criadoEm = LocalDateTime.now();
    }

    // Getters e Setters
    public UUID getId()                      { return id; }
    public void setId(UUID id)               { this.id = id; }
    public String getTitulo()                { return titulo; }
    public void setTitulo(String t)          { this.titulo = t; }
    public String getDescricao()             { return descricao; }
    public void setDescricao(String d)       { this.descricao = d; }
    public String getMarca()                 { return marca; }
    public void setMarca(String m)           { this.marca = m; }
    public String getModelo()                { return modelo; }
    public void setModelo(String m)          { this.modelo = m; }
    public int getAnoFabricacao()            { return anoFabricacao; }
    public void setAnoFabricacao(int a)      { this.anoFabricacao = a; }
    public Integer getAnoModelo()            { return anoModelo; }
    public void setAnoModelo(Integer a)      { this.anoModelo = a; }
    public BigDecimal getPreco()             { return preco; }
    public void setPreco(BigDecimal p)       { this.preco = p; }
    public Integer getKm()                   { return km; }
    public void setKm(Integer k)             { this.km = k; }
    public String getCor()                   { return cor; }
    public void setCor(String c)             { this.cor = c; }
    public String getFotoUrl()               { return fotoUrl; }
    public void setFotoUrl(String f)         { this.fotoUrl = f; }
    public boolean isAtivo()                 { return ativo; }
    public void setAtivo(boolean a)          { this.ativo = a; }
    public LocalDateTime getCriadoEm()       { return criadoEm; }
    public void setCriadoEm(LocalDateTime c) { this.criadoEm = c; }
}
