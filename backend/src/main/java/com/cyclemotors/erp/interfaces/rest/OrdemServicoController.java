package com.cyclemotors.erp.interfaces.rest;

import com.cyclemotors.erp.application.ordemservico.*;
import com.cyclemotors.erp.application.ordemservico.dto.*;
import com.cyclemotors.erp.domain.ordemservico.StatusOrdemServico;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/ordens-servico")
public class OrdemServicoController {

    private final CriarOrdemServicoUseCase    criarOS;
    private final BuscarOrdemServicoUseCase   buscarOS;
    private final RegistrarDiagnosticoUseCase registrarDiagnostico;
    private final AtualizarStatusUseCase      atualizarStatus;
    private final AdicionarItemServicoUseCase adicionarServico;
    private final AdicionarItemPecaUseCase    adicionarItemPeca;
    private final AtribuirMecanicoUseCase     atribuirMecanico;
    private final JdbcTemplate                jdbc;

    public OrdemServicoController(CriarOrdemServicoUseCase criarOS,
                                   BuscarOrdemServicoUseCase buscarOS,
                                   RegistrarDiagnosticoUseCase registrarDiagnostico,
                                   AtualizarStatusUseCase atualizarStatus,
                                   AdicionarItemServicoUseCase adicionarServico,
                                   AdicionarItemPecaUseCase adicionarItemPeca,
                                   AtribuirMecanicoUseCase atribuirMecanico,
                                   JdbcTemplate jdbc) {
        this.criarOS              = criarOS;
        this.buscarOS             = buscarOS;
        this.registrarDiagnostico = registrarDiagnostico;
        this.atualizarStatus      = atualizarStatus;
        this.adicionarServico     = adicionarServico;
        this.adicionarItemPeca    = adicionarItemPeca;
        this.atribuirMecanico     = atribuirMecanico;
        this.jdbc                 = jdbc;
    }

    // ── CRUD ────────────────────────────────────────────────────────────────

    @PostMapping
    public ResponseEntity<OrdemServicoResponse> criar(@Valid @RequestBody CriarOrdemServicoRequest req) {
        var response = criarOS.execute(req);
        return ResponseEntity.created(URI.create("/api/ordens-servico/" + response.id())).body(response);
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> listarTodas(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(required = false)    String status) {

        var todas = buscarOS.todas();

        // filtrar por status se informado
        if (status != null && !status.isBlank()) {
            try {
                var s = StatusOrdemServico.valueOf(status.toUpperCase());
                todas = todas.stream().filter(o -> o.status() == s).toList();
            } catch (IllegalArgumentException ignored) {}
        }

        int total    = todas.size();
        int fromIdx  = Math.min(page * size, total);
        int toIdx    = Math.min(fromIdx + size, total);
        var pagina   = todas.subList(fromIdx, toIdx);

        return ResponseEntity.ok(Map.of(
            "content",       pagina,
            "page",          page,
            "size",          size,
            "totalElements", total,
            "totalPages",    (int) Math.ceil((double) total / size)
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrdemServicoResponse> buscarPorId(@PathVariable UUID id) {
        return ResponseEntity.ok(buscarOS.porId(id));
    }

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<List<OrdemServicoResponse>> porCliente(@PathVariable UUID clienteId) {
        return ResponseEntity.ok(buscarOS.porCliente(clienteId));
    }

    @GetMapping("/moto/{motoId}")
    public ResponseEntity<List<OrdemServicoResponse>> porMoto(@PathVariable UUID motoId) {
        return ResponseEntity.ok(buscarOS.porMoto(motoId));
    }

    @GetMapping("/mecanico/{mecanicoId}")
    public ResponseEntity<List<OrdemServicoResponse>> porMecanico(@PathVariable UUID mecanicoId) {
        return ResponseEntity.ok(buscarOS.porMecanico(mecanicoId));
    }

    // ── Histórico de status ──────────────────────────────────────────────────

    @GetMapping("/{id}/historico")
    public ResponseEntity<List<Map<String, Object>>> historico(@PathVariable UUID id) {
        var rows = jdbc.queryForList("""
            SELECT h.status_anterior, h.status_novo, h.observacao, h.criado_em
            FROM historico_os h
            WHERE h.os_id = ?
            ORDER BY h.criado_em ASC
        """, id);
        return ResponseEntity.ok(rows.stream().map(row -> {
            var m = new LinkedHashMap<String, Object>();
            m.put("statusAnterior", row.get("status_anterior"));
            m.put("statusNovo",     row.get("status_novo"));
            m.put("observacao",     row.get("observacao"));
            m.put("criadoEm",       row.get("criado_em") != null ? row.get("criado_em").toString() : null);
            return (Map<String, Object>) m;
        }).toList());
    }

    // ── Ações de status ──────────────────────────────────────────────────────

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrdemServicoResponse> atualizarStatus(
            @PathVariable UUID id,
            @RequestParam String status) {
        var statusEnum = StatusOrdemServico.valueOf(status.toUpperCase());
        var response   = atualizarStatus.execute(id, statusEnum);
        registrarHistorico(id, null, statusEnum.name(), null);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/aprovar")
    public ResponseEntity<OrdemServicoResponse> aprovar(@PathVariable UUID id) {
        var response = atualizarStatus.execute(id, StatusOrdemServico.APROVADA);
        registrarHistorico(id, "AGUARDANDO_APROVACAO", "APROVADA", null);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/reprovar")
    public ResponseEntity<OrdemServicoResponse> reprovar(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        var motivo   = body.getOrDefault("motivo", "Sem motivo informado");
        var response = atualizarStatus.execute(id, StatusOrdemServico.CANCELADA);
        registrarHistorico(id, "AGUARDANDO_APROVACAO", "CANCELADA", motivo);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/diagnostico")
    public ResponseEntity<OrdemServicoResponse> diagnostico(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        var req = new RegistrarDiagnosticoRequest(
                body.get("diagnostico"),
                body.get("mecanicoId") != null ? UUID.fromString(body.get("mecanicoId")) : null,
                null);
        return ResponseEntity.ok(registrarDiagnostico.execute(id, req));
    }

    @PostMapping("/{id}/servicos")
    public ResponseEntity<OrdemServicoResponse> adicionarServico(
            @PathVariable UUID id,
            @RequestBody AdicionarItemServicoRequest req) {
        return ResponseEntity.ok(adicionarServico.execute(id, req));
    }

    @PostMapping("/{id}/pecas")
    public ResponseEntity<OrdemServicoResponse> adicionarPeca(
            @PathVariable UUID id,
            @Valid @RequestBody AdicionarItemPecaRequest req) {
        return ResponseEntity.ok(adicionarItemPeca.execute(id, req));
    }

    // ── Mecânico ─────────────────────────────────────────────────────────────

    @GetMapping("/prazo-sugerido")
    public ResponseEntity<Map<String, String>> prazoSugerido(@RequestParam UUID mecanicoId) {
        var prazo = atribuirMecanico.prazoSugerido(mecanicoId);
        return ResponseEntity.ok(Map.of("prazoSugerido", prazo.toString()));
    }

    @PatchMapping("/{id}/mecanico")
    public ResponseEntity<OrdemServicoResponse> atribuirMecanico(
            @PathVariable UUID id,
            @RequestParam UUID mecanicoId) {
        return ResponseEntity.ok(atribuirMecanico.execute(id, mecanicoId));
    }

    // ── Helper ───────────────────────────────────────────────────────────────

    private void registrarHistorico(UUID osId, String anterior, String novo, String obs) {
        try {
            jdbc.update("""
                INSERT INTO historico_os (id, os_id, status_anterior, status_novo, observacao, criado_em)
                VALUES (gen_random_uuid(), ?, ?, ?, ?, NOW())
            """, osId, anterior, novo, obs);
        } catch (Exception ignored) {}
    }
}
