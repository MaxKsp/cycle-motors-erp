package com.cyclemotors.erp.domain.ordemservico;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

public class OrdemServico {

    private final UUID id;
    private final UUID clienteId;
    private final UUID motoId;
    private UUID mecanicoId;
    private String queixaCliente;
    private String diagnostico;
    private String motivoReprovacao;
    private StatusOrdemServico status;
    private LocalDate previsaoEntrega;
    private final LocalDateTime criadaEm;
    private LocalDateTime atualizadaEm;
    private LocalDateTime finalizadaEm;
    private LocalDateTime entregueEm;

    private final List<ItemServico> itensServico = new ArrayList<>();
    private final List<ItemPeca> itensPeca = new ArrayList<>();

    // ── Construtor para nova OS ────────────────────────────────────────────────
    public OrdemServico(UUID clienteId, UUID motoId, String queixaCliente) {
        validate(clienteId, motoId, queixaCliente);
        this.id = UUID.randomUUID();
        this.clienteId = clienteId;
        this.motoId = motoId;
        this.queixaCliente = queixaCliente;
        this.status = StatusOrdemServico.ABERTA;
        this.criadaEm = LocalDateTime.now();
        this.atualizadaEm = this.criadaEm;
    }

    // ── Construtor para reconstituição do banco ────────────────────────────────
    public OrdemServico(UUID id, UUID clienteId, UUID motoId, UUID mecanicoId,
                        String queixaCliente, String diagnostico, String motivoReprovacao,
                        StatusOrdemServico status, LocalDate previsaoEntrega,
                        LocalDateTime criadaEm, LocalDateTime atualizadaEm,
                        LocalDateTime finalizadaEm, LocalDateTime entregueEm) {
        validate(clienteId, motoId, queixaCliente);
        this.id = id;
        this.clienteId = clienteId;
        this.motoId = motoId;
        this.mecanicoId = mecanicoId;
        this.queixaCliente = queixaCliente;
        this.diagnostico = diagnostico;
        this.motivoReprovacao = motivoReprovacao;
        this.status = status;
        this.previsaoEntrega = previsaoEntrega;
        this.criadaEm = criadaEm;
        this.atualizadaEm = atualizadaEm;
        this.finalizadaEm = finalizadaEm;
        this.entregueEm = entregueEm;
    }

    private void validate(UUID clienteId, UUID motoId, String queixaCliente) {
        if (clienteId == null) throw new IllegalArgumentException("Cliente e obrigatorio");
        if (motoId == null)    throw new IllegalArgumentException("Moto e obrigatoria");
        if (queixaCliente == null || queixaCliente.isBlank())
            throw new IllegalArgumentException("Queixa do cliente e obrigatoria");
    }

    // ── Comportamentos de domínio ──────────────────────────────────────────────

    public void iniciarAnalise() {
        assertNaoCanceladaOuEntregue();
        if (status != StatusOrdemServico.ABERTA)
            throw new IllegalStateException("OS precisa estar ABERTA para iniciar analise");
        this.status = StatusOrdemServico.EM_ANALISE;
        touched();
    }

    public void registrarDiagnostico(String diagnostico, UUID mecanicoId) {
        assertNaoCanceladaOuEntregue();
        if (diagnostico == null || diagnostico.isBlank())
            throw new IllegalArgumentException("Diagnostico nao pode ser vazio");
        this.diagnostico = diagnostico;
        this.mecanicoId = mecanicoId;
        this.status = StatusOrdemServico.AGUARDANDO_APROVACAO;
        touched();
    }

    public void aguardarAprovacao() {
        assertNaoCanceladaOuEntregue();
        if (status != StatusOrdemServico.EM_ANALISE)
            throw new IllegalStateException("OS precisa estar EM_ANALISE para aguardar aprovacao");
        this.status = StatusOrdemServico.AGUARDANDO_APROVACAO;
        touched();
    }

    public void aprovar() {
        if (status != StatusOrdemServico.AGUARDANDO_APROVACAO)
            throw new IllegalStateException("OS precisa estar AGUARDANDO_APROVACAO para ser aprovada");
        this.status = StatusOrdemServico.APROVADA;
        touched();
    }

    public void reprovar(String motivo) {
        if (status != StatusOrdemServico.AGUARDANDO_APROVACAO)
            throw new IllegalStateException("OS precisa estar AGUARDANDO_APROVACAO para ser reprovada");
        this.motivoReprovacao = motivo;
        this.status = StatusOrdemServico.CANCELADA;
        touched();
    }

    public void iniciarExecucao() {
        if (status != StatusOrdemServico.APROVADA)
            throw new IllegalStateException("OS precisa estar APROVADA para iniciar execucao");
        this.status = StatusOrdemServico.EM_EXECUCAO;
        touched();
    }

    public void finalizar() {
        if (status != StatusOrdemServico.APROVADA && status != StatusOrdemServico.EM_EXECUCAO)
            throw new IllegalStateException("OS precisa estar APROVADA ou EM_EXECUCAO para ser finalizada");
        this.status = StatusOrdemServico.FINALIZADA;
        this.finalizadaEm = LocalDateTime.now();
        touched();
    }

    public void entregar() {
        if (status != StatusOrdemServico.FINALIZADA)
            throw new IllegalStateException("OS precisa estar FINALIZADA para ser entregue");
        this.status = StatusOrdemServico.ENTREGUE;
        this.entregueEm = LocalDateTime.now();
        touched();
    }

    public void cancelar() {
        if (status == StatusOrdemServico.ENTREGUE)
            throw new IllegalStateException("OS ja entregue nao pode ser cancelada");
        if (status == StatusOrdemServico.CANCELADA)
            throw new IllegalStateException("OS ja esta cancelada");
        this.status = StatusOrdemServico.CANCELADA;
        touched();
    }

    public void adicionarItemServico(ItemServico item) {
        assertPodeReceber();
        itensServico.add(item);
        touched();
    }

    public void adicionarItemPeca(ItemPeca item) {
        assertPodeReceber();
        itensPeca.add(item);
        touched();
    }

    public void definirPrevisaoEntrega(LocalDate previsao) {
        assertNaoCanceladaOuEntregue();
        this.previsaoEntrega = previsao;
        touched();
    }

    // ── Cálculo de valores (sempre no domínio) ─────────────────────────────────

    public BigDecimal getValorServicos() {
        return itensServico.stream()
                .map(ItemServico::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public BigDecimal getValorPecas() {
        return itensPeca.stream()
                .map(ItemPeca::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public BigDecimal getValorTotal() {
        return getValorServicos().add(getValorPecas());
    }

    // ── Guards internos ────────────────────────────────────────────────────────

    private void assertNaoCanceladaOuEntregue() {
        if (status == StatusOrdemServico.CANCELADA || status == StatusOrdemServico.ENTREGUE)
            throw new IllegalStateException("Nao e possivel alterar OS no status " + status);
    }

    private void assertPodeReceber() {
        if (status == StatusOrdemServico.CANCELADA || status == StatusOrdemServico.ENTREGUE
                || status == StatusOrdemServico.FINALIZADA)
            throw new IllegalStateException("OS no status " + status + " nao aceita novos itens");
    }

    private void touched() {
        this.atualizadaEm = LocalDateTime.now();
    }

    // ── Getters ────────────────────────────────────────────────────────────────

    public UUID getId()                          { return id; }
    public UUID getClienteId()                   { return clienteId; }
    public UUID getMotoId()                      { return motoId; }
    public UUID getMecanicoId()                  { return mecanicoId; }
    public String getQueixaCliente()             { return queixaCliente; }
    public String getDiagnostico()               { return diagnostico; }
    public String getMotivoReprovacao()          { return motivoReprovacao; }
    public StatusOrdemServico getStatus()        { return status; }
    public LocalDate getPrevisaoEntrega()        { return previsaoEntrega; }
    public LocalDateTime getCriadaEm()           { return criadaEm; }
    public LocalDateTime getAtualizadaEm()       { return atualizadaEm; }
    public LocalDateTime getFinalizadaEm()       { return finalizadaEm; }
    public LocalDateTime getEntregueEm()         { return entregueEm; }
    public List<ItemServico> getItensServico()   { return Collections.unmodifiableList(itensServico); }
    public List<ItemPeca> getItensPeca()         { return Collections.unmodifiableList(itensPeca); }
}
