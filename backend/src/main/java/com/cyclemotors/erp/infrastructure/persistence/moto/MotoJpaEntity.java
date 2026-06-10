package com.cyclemotors.erp.infrastructure.persistence.moto;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "motos")
public class MotoJpaEntity {

    @Id
    private UUID id;

    @Column(name = "cliente_id", nullable = false)
    private UUID clienteId;

    @Column(nullable = false, length = 80)
    private String marca;

    @Column(nullable = false, length = 80)
    private String modelo;

    /** Ano de Fabricação */
    private Integer ano;

    /** Ano/Modelo (pode ser diferente do fabricação) */
    @Column(name = "ano_modelo")
    private Integer anoModelo;

    @Column(length = 10)
    private String placa;

    @Column(length = 40)
    private String chassi;

    @Column(length = 40)
    private String cor;

    @Column(name = "km_atual")
    private Integer kmAtual;

    @Column(nullable = false)
    private boolean ativa = true;

    public UUID getId()                 { return id; }
    public void setId(UUID id)          { this.id = id; }
    public UUID getClienteId()          { return clienteId; }
    public void setClienteId(UUID v)    { this.clienteId = v; }
    public String getMarca()            { return marca; }
    public void setMarca(String v)      { this.marca = v; }
    public String getModelo()           { return modelo; }
    public void setModelo(String v)     { this.modelo = v; }
    public Integer getAno()             { return ano; }
    public void setAno(Integer v)       { this.ano = v; }
    public Integer getAnoModelo()       { return anoModelo; }
    public void setAnoModelo(Integer v) { this.anoModelo = v; }
    public String getPlaca()            { return placa; }
    public void setPlaca(String v)      { this.placa = v; }
    public String getChassi()           { return chassi; }
    public void setChassi(String v)     { this.chassi = v; }
    public String getCor()              { return cor; }
    public void setCor(String v)        { this.cor = v; }
    public Integer getKmAtual()         { return kmAtual; }
    public void setKmAtual(Integer v)   { this.kmAtual = v; }
    public boolean isAtiva()            { return ativa; }
    public void setAtiva(boolean v)     { this.ativa = v; }
}
