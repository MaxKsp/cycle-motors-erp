package com.cyclemotors.erp.infrastructure.persistence.ordemservico;

import com.cyclemotors.erp.domain.ordemservico.StatusOrdemServico;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "ordens_servico")
public class OrdemServicoJpaEntity {

    @Id
    private UUID id;

    @Column(name = "cliente_id", nullable = false)
    private UUID clienteId;

    @Column(name = "moto_id", nullable = false)
    private UUID motoId;

    @Column(name = "mecanico_id")
    private UUID mecanicoId;

    @Column(name = "queixa_cliente", nullable = false, columnDefinition = "TEXT")
    private String queixaCliente;

    @Column(columnDefinition = "TEXT")
    private String diagnostico;

    @Column(name = "motivo_reprovacao", columnDefinition = "TEXT")
    private String motivoReprovacao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusOrdemServico status;

    @Column(name = "previsao_entrega")
    private LocalDate previsaoEntrega;

    @Column(name = "criada_em", nullable = false)
    private LocalDateTime criadaEm;

    @Column(name = "atualizada_em", nullable = false)
    private LocalDateTime atualizadaEm;

    @Column(name = "finalizada_em")
    private LocalDateTime finalizadaEm;

    @Column(name = "entregue_em")
    private LocalDateTime entregueEm;

    @OneToMany(mappedBy = "os", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<ItemServicoJpaEntity> itensServico = new ArrayList<>();

    @OneToMany(mappedBy = "os", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<ItemPecaJpaEntity> itensPeca = new ArrayList<>();

    // Getters e Setters
    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UUID getClienteId() { return clienteId; }
    public void setClienteId(UUID clienteId) { this.clienteId = clienteId; }
    public UUID getMotoId() { return motoId; }
    public void setMotoId(UUID motoId) { this.motoId = motoId; }
    public UUID getMecanicoId() { return mecanicoId; }
    public void setMecanicoId(UUID mecanicoId) { this.mecanicoId = mecanicoId; }
    public String getQueixaCliente() { return queixaCliente; }
    public void setQueixaCliente(String queixaCliente) { this.queixaCliente = queixaCliente; }
    public String getDiagnostico() { return diagnostico; }
    public void setDiagnostico(String diagnostico) { this.diagnostico = diagnostico; }
    public String getMotivoReprovacao() { return motivoReprovacao; }
    public void setMotivoReprovacao(String motivoReprovacao) { this.motivoReprovacao = motivoReprovacao; }
    public StatusOrdemServico getStatus() { return status; }
    public void setStatus(StatusOrdemServico status) { this.status = status; }
    public LocalDate getPrevisaoEntrega() { return previsaoEntrega; }
    public void setPrevisaoEntrega(LocalDate previsaoEntrega) { this.previsaoEntrega = previsaoEntrega; }
    public LocalDateTime getCriadaEm() { return criadaEm; }
    public void setCriadaEm(LocalDateTime criadaEm) { this.criadaEm = criadaEm; }
    public LocalDateTime getAtualizadaEm() { return atualizadaEm; }
    public void setAtualizadaEm(LocalDateTime atualizadaEm) { this.atualizadaEm = atualizadaEm; }
    public LocalDateTime getFinalizadaEm() { return finalizadaEm; }
    public void setFinalizadaEm(LocalDateTime finalizadaEm) { this.finalizadaEm = finalizadaEm; }
    public LocalDateTime getEntregueEm() { return entregueEm; }
    public void setEntregueEm(LocalDateTime entregueEm) { this.entregueEm = entregueEm; }
    public List<ItemServicoJpaEntity> getItensServico() { return itensServico; }
    public void setItensServico(List<ItemServicoJpaEntity> itensServico) { this.itensServico = itensServico; }
    public List<ItemPecaJpaEntity> getItensPeca() { return itensPeca; }
    public void setItensPeca(List<ItemPecaJpaEntity> itensPeca) { this.itensPeca = itensPeca; }
}
