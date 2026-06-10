package com.cyclemotors.erp.domain.moto;

import java.util.UUID;

public class Moto {
    private final UUID id;
    private final UUID clienteId;
    private String marca;
    private String modelo;
    private Integer ano;        // Ano de Fabricação
    private Integer anoModelo;  // Ano/Modelo (pode diferir do fabricação)
    private String placa;
    private String chassi;
    private String cor;
    private Integer kmAtual;
    private boolean ativa;

    public Moto(UUID id, UUID clienteId, String marca, String modelo,
                Integer ano, Integer anoModelo, String placa, String chassi,
                String cor, Integer kmAtual) {
        if (clienteId == null) throw new IllegalArgumentException("ClienteId e obrigatorio");
        if (marca == null || marca.isBlank()) throw new IllegalArgumentException("Marca e obrigatoria");
        if (modelo == null || modelo.isBlank()) throw new IllegalArgumentException("Modelo e obrigatorio");

        this.id         = id == null ? UUID.randomUUID() : id;
        this.clienteId  = clienteId;
        this.marca      = marca;
        this.modelo     = modelo;
        this.ano        = ano;
        this.anoModelo  = anoModelo;
        this.placa      = placa;
        this.chassi     = chassi;
        this.cor        = cor;
        this.kmAtual    = kmAtual;
        this.ativa      = true;
    }

    public void atualizar(String placa, String cor, Integer kmAtual) {
        this.placa   = placa;
        this.cor     = cor;
        this.kmAtual = kmAtual;
    }

    public void desativar() { this.ativa = false; }

    public UUID    getId()         { return id; }
    public UUID    getClienteId()  { return clienteId; }
    public String  getMarca()      { return marca; }
    public String  getModelo()     { return modelo; }
    public Integer getAno()        { return ano; }
    public Integer getAnoModelo()  { return anoModelo; }
    public String  getPlaca()      { return placa; }
    public String  getChassi()     { return chassi; }
    public String  getCor()        { return cor; }
    public Integer getKmAtual()    { return kmAtual; }
    public boolean isAtiva()       { return ativa; }
}
