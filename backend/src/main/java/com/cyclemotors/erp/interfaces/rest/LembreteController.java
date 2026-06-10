package com.cyclemotors.erp.interfaces.rest;

import com.cyclemotors.erp.infrastructure.email.EmailService;
import com.cyclemotors.erp.infrastructure.whatsapp.WhatsAppService;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/lembretes")
public class LembreteController {

    private final JdbcTemplate jdbc;
    private final EmailService emailService;
    private final WhatsAppService whatsAppService;

    public LembreteController(JdbcTemplate jdbc, EmailService emailService, WhatsAppService whatsAppService) {
        this.jdbc            = jdbc;
        this.emailService    = emailService;
        this.whatsAppService = whatsAppService;
    }

    // ── CRUD ───────────────────────────────────────────────────────────────────

    @GetMapping("/moto/{motoId}")
    public ResponseEntity<List<Map<String, Object>>> porMoto(@PathVariable UUID motoId) {
        var rows = jdbc.queryForList(
            "SELECT * FROM lembretes_preventivos WHERE moto_id = ? AND ativo = TRUE ORDER BY proxima_data NULLS LAST",
            motoId);
        return ResponseEntity.ok(rows.stream().map(this::mapear).toList());
    }

    @GetMapping("/todos")
    public ResponseEntity<List<Map<String, Object>>> todos() {
        var rows = jdbc.queryForList(
            "SELECT l.*, m.marca, m.modelo, m.placa, " +
            "       c.nome AS cliente_nome " +
            "FROM lembretes_preventivos l " +
            "JOIN motos m ON m.id = l.moto_id " +
            "JOIN clientes c ON c.id = m.cliente_id " +
            "WHERE l.ativo = TRUE ORDER BY l.proxima_data NULLS LAST");
        return ResponseEntity.ok(rows.stream().map(row -> {
            var m = mapear(row);
            m.put("motoMarca",   row.get("marca"));
            m.put("motoModelo",  row.get("modelo"));
            m.put("motoPlaca",   row.get("placa"));
            m.put("clienteNome", row.get("cliente_nome"));
            return m;
        }).toList());
    }

    @PostMapping("/{id}/notificar")
    public ResponseEntity<Void> notificar(@PathVariable UUID id) {
        jdbc.update("UPDATE lembretes_preventivos SET notificado=TRUE WHERE id=?", id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> criar(@RequestBody Map<String, Object> body) {
        var id         = UUID.randomUUID();
        var motoId     = UUID.fromString((String) body.get("motoId"));
        var tipo       = (String) body.get("tipoServico");
        var descricao  = (String) body.getOrDefault("descricao", "");
        var intervKm   = body.get("intervaloKm")   != null ? Integer.parseInt(body.get("intervaloKm").toString())   : null;
        var intervDias = body.get("intervaloDias")  != null ? Integer.parseInt(body.get("intervaloDias").toString())  : null;
        var ultimoKm   = body.get("ultimoKm")       != null ? Integer.parseInt(body.get("ultimoKm").toString())       : null;
        var ultimaData = body.get("ultimaData")     != null ? LocalDate.parse(body.get("ultimaData").toString())      : null;

        Integer proximoKm  = (ultimoKm  != null && intervKm   != null) ? ultimoKm  + intervKm   : null;
        LocalDate proximaData = (ultimaData != null && intervDias != null) ? ultimaData.plusDays(intervDias) :
                               (intervDias != null)                         ? LocalDate.now().plusDays(intervDias) : null;

        jdbc.update(
            "INSERT INTO lembretes_preventivos (id,moto_id,tipo_servico,descricao,intervalo_km,intervalo_dias," +
            "ultimo_km,ultima_data,proximo_km,proxima_data) VALUES (?,?,?,?,?,?,?,?,?,?)",
            id, motoId, tipo, descricao, intervKm, intervDias, ultimoKm, ultimaData, proximoKm, proximaData);

        return ResponseEntity.status(201).body(buscarPorId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> atualizar(
            @PathVariable UUID id, @RequestBody Map<String, Object> body) {
        var ultimoKm   = body.get("ultimoKm")   != null ? Integer.parseInt(body.get("ultimoKm").toString())   : null;
        var ultimaData = body.get("ultimaData") != null ? LocalDate.parse(body.get("ultimaData").toString())  : null;
        var intervKm   = body.get("intervaloKm")  != null ? Integer.parseInt(body.get("intervaloKm").toString())  : null;
        var intervDias = body.get("intervaloDias") != null ? Integer.parseInt(body.get("intervaloDias").toString()) : null;

        Integer proximoKm     = (ultimoKm  != null && intervKm   != null) ? ultimoKm  + intervKm   : null;
        LocalDate proximaData = (ultimaData != null && intervDias != null) ? ultimaData.plusDays(intervDias) : null;

        jdbc.update(
            "UPDATE lembretes_preventivos SET tipo_servico=?, descricao=?, intervalo_km=?, intervalo_dias=?," +
            "ultimo_km=?, ultima_data=?, proximo_km=?, proxima_data=?, notificado=FALSE, atualizado_em=NOW() WHERE id=?",
            body.getOrDefault("tipoServico", ""), body.getOrDefault("descricao", ""),
            intervKm, intervDias, ultimoKm, ultimaData, proximoKm, proximaData, id);

        return ResponseEntity.ok(buscarPorId(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> desativar(@PathVariable UUID id) {
        jdbc.update("UPDATE lembretes_preventivos SET ativo=FALSE WHERE id=?", id);
        return ResponseEntity.noContent().build();
    }

    // ── Job agendado: roda diariamente às 08h ──────────────────────────────────

    @Scheduled(cron = "0 0 8 * * *")
    public void verificarLembretes() {
        var vencidos = jdbc.queryForList(
            "SELECT l.id, l.moto_id, l.tipo_servico, l.proxima_data, l.proximo_km, " +
            "       m.marca, m.modelo, m.placa, m.km_atual, " +
            "       c.nome AS cliente_nome, c.telefone AS cliente_telefone, u.email AS cliente_email " +
            "FROM lembretes_preventivos l " +
            "JOIN motos m ON m.id = l.moto_id " +
            "JOIN clientes c ON c.id = m.cliente_id " +
            "JOIN usuarios u ON u.id = c.usuario_id " +
            "WHERE l.ativo = TRUE AND l.notificado = FALSE " +
            "  AND (l.proxima_data <= CURRENT_DATE + INTERVAL '7 days' " +
            "   OR (l.proximo_km IS NOT NULL AND m.km_atual >= l.proximo_km - 500))");

        for (var row : vencidos) {
            var lembreteId      = row.get("id").toString();
            var clienteEmail    = (String) row.get("cliente_email");
            var clienteNome     = (String) row.get("cliente_nome");
            var clienteTelefone = (String) row.get("cliente_telefone");
            var tipo            = (String) row.get("tipo_servico");
            var marca           = (String) row.get("marca");
            var modelo          = (String) row.get("modelo");
            var moto            = marca + " " + modelo;

            try {
                emailService.enviarLembrete(clienteEmail, clienteNome, moto, tipo);
                if (clienteTelefone != null && !clienteTelefone.isBlank()) {
                    whatsAppService.enviarLembrete(clienteTelefone, clienteNome, moto, tipo);
                }
                jdbc.update("UPDATE lembretes_preventivos SET notificado=TRUE WHERE id=?",
                        UUID.fromString(lembreteId));
            } catch (Exception ignored) {}
        }
    }

    // ── Helpers ────────────────────────────────────────────────────────────────

    private Map<String, Object> buscarPorId(UUID id) {
        var rows = jdbc.queryForList("SELECT * FROM lembretes_preventivos WHERE id=?", id);
        return rows.isEmpty() ? Map.of() : mapear(rows.get(0));
    }

    private Map<String, Object> mapear(Map<String, Object> row) {
        var m = new LinkedHashMap<String, Object>();
        m.put("id",            row.get("id").toString());
        m.put("motoId",        row.get("moto_id").toString());
        m.put("tipoServico",   row.get("tipo_servico"));
        m.put("descricao",     row.get("descricao"));
        m.put("intervaloKm",   row.get("intervalo_km"));
        m.put("intervaloDias", row.get("intervalo_dias"));
        m.put("ultimoKm",      row.get("ultimo_km"));
        m.put("ultimaData",    row.get("ultima_data") != null ? row.get("ultima_data").toString() : null);
        m.put("proximoKm",     row.get("proximo_km"));
        m.put("proximaData",   row.get("proxima_data") != null ? row.get("proxima_data").toString() : null);
        m.put("notificado",    row.get("notificado"));
        m.put("ativo",         row.get("ativo"));
        return m;
    }
}
