package com.cyclemotors.erp.domain.cliente;

import java.util.UUID;

public class Cliente {
    private final UUID id;
    private final UUID usuarioId;
    private String nome;
    private String cpf;
    private String telefone;
    private String email;

    public Cliente(UUID id, UUID usuarioId, String nome, String cpf, String telefone, String email) {
        if (usuarioId == null) throw new IllegalArgumentException("UsuarioId e obrigatorio");
        if (nome == null || nome.isBlank()) throw new IllegalArgumentException("Nome e obrigatorio");
        if (cpf == null || cpf.isBlank()) throw new IllegalArgumentException("CPF e obrigatorio");

        this.id = id == null ? UUID.randomUUID() : id;
        this.usuarioId = usuarioId;
        this.nome = nome;
        this.cpf = cpf;
        this.telefone = telefone;
        this.email = email;
    }

    public void atualizar(String nome, String telefone) {
        if (nome == null || nome.isBlank()) throw new IllegalArgumentException("Nome e obrigatorio");
        this.nome = nome;
        this.telefone = telefone;
    }

    public UUID getId()       { return id; }
    public UUID getUsuarioId(){ return usuarioId; }
    public String getNome()   { return nome; }
    public String getCpf()    { return cpf; }
    public String getTelefone(){ return telefone; }
    public String getEmail()  { return email; }
}
