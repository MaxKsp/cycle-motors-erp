package com.cyclemotors.erp.interfaces.rest;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/relatorios")
public class RelatorioController {

    private final JdbcTemplate jdbc;

    public RelatorioController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @GetMapping("/produtividade")
    public ResponseEntity<List<Map<String, Object>>> produtividade(
            @RequestParam(required = false) String de,
            @RequestParam(required = false) String ate) {
        var dtDe  = de  != null ? LocalDate.parse(de)  : LocalDate.now().withDayOfMonth(1);
        var dtAte = ate != null ? LocalDate.parse(ate) : LocalDate.now();

        var rows = jdbc.queryForList(
            "SELECT u.nome AS mecanico, " +
            "       COUNT(os.id) FILTER (WHERE os.status NOT IN ('CANCELADA')) AS total_os, " +
            "       COUNT(os.id) FILTER (WHERE os.status = 'ENTREGUE') AS entregues, " +
            "       COUNT(os.id) FILTER (WHERE os.status = 'CANCELADA') AS canceladas, " +
            "       COALESCE(SUM(os.valor_total) FILTER (WHERE os.status = 'ENTREGUE'),0) AS receita, " +
            "       ROUND(AVG(EXTRACT(EPOCH FROM (os.entregue_em - os.criada_em))/3600) " +
            "             FILTER (WHERE os.entregue_em IS NOT NULL), 1) AS media_horas " +
            "FROM usuarios u " +
            "LEFT JOIN ordens_servico os ON os.mecanico_id = u.id " +
            "     AND os.criada_em::date BETWEEN ? AND ? " +
            "WHERE u.perfil IN ('MECANICO','ADMIN') " +
            "GROUP BY u.nome " +
            "ORDER BY receita DESC NULLS LAST",
            dtDe, dtAte);

        return ResponseEntity.ok(rows.stream().map(row -> {
            var m = new java.util.LinkedHashMap<String, Object>();
            m.put("mecanico",    row.get("mecanico"));
            m.put("totalOs",     row.get("total_os"));
            m.put("entregues",   row.get("entregues"));
            m.put("canceladas",  row.get("canceladas"));
            m.put("receita",     row.get("receita"));
            m.put("mediaHoras",  row.get("media_horas"));
            return (Map<String, Object>) m;
        }).toList());
    }

    @GetMapping("/produtividade/csv")
    public ResponseEntity<byte[]> produtividadeCsv(
            @RequestParam(required = false) String de,
            @RequestParam(required = false) String ate) {
        var dados = (List<Map<String, Object>>) produtividade(de, ate).getBody();
        var sb = new StringBuilder();
        sb.append("Mecânico,OS Total,Entregues,Canceladas,Receita (R$),Média Horas\n");
        if (dados != null) {
            for (var row : dados) {
                sb.append(esc(row.get("mecanico"))).append(',')
                  .append(row.get("totalOs")).append(',')
                  .append(row.get("entregues")).append(',')
                  .append(row.get("canceladas")).append(',')
                  .append(row.get("receita")).append(',')
                  .append(row.getOrDefault("mediaHoras","")).append('\n');
            }
        }
        var bytes = sb.toString().getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("text/csv;charset=UTF-8"))
            .header(HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=\"produtividade.csv\"")
            .body(bytes);
    }

    @GetMapping("/os/csv")
    public ResponseEntity<byte[]> osCsv(
            @RequestParam(required = false) String de,
            @RequestParam(required = false) String ate) {
        var dtDe  = de  != null ? LocalDate.parse(de)  : LocalDate.now().withDayOfMonth(1);
        var dtAte = ate != null ? LocalDate.parse(ate) : LocalDate.now();

        var rows = jdbc.queryForList(
            "SELECT os.numero, c.nome AS cliente, m.marca, m.modelo, m.placa, " +
            "       os.status, os.valor_total, os.criada_em, os.entregue_em, " +
            "       u.nome AS mecanico " +
            "FROM ordens_servico os " +
            "JOIN motos m ON m.id = os.moto_id " +
            "JOIN clientes c ON c.id = m.cliente_id " +
            "LEFT JOIN usuarios u ON u.id = os.mecanico_id " +
            "WHERE os.criada_em::date BETWEEN ? AND ? " +
            "ORDER BY os.criada_em DESC",
            dtDe, dtAte);

        var sb = new StringBuilder();
        sb.append("Número,Cliente,Moto,Placa,Status,Valor (R$),Criada em,Entregue em,Mecânico\n");
        for (var row : rows) {
            sb.append(esc(row.get("numero"))).append(',')
              .append(esc(row.get("cliente"))).append(',')
              .append(esc(row.get("marca") + " " + row.get("modelo"))).append(',')
              .append(esc(row.get("placa"))).append(',')
              .append(row.get("status")).append(',')
              .append(row.get("valor_total")).append(',')
              .append(row.get("criada_em") != null ? row.get("criada_em").toString().substring(0,10) : "").append(',')
              .append(row.get("entregue_em") != null ? row.get("entregue_em").toString().substring(0,10) : "").append(',')
              .append(esc(row.get("mecanico"))).append('\n');
        }
        var bytes = sb.toString().getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("text/csv;charset=UTF-8"))
            .header(HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=\"ordens-servico.csv\"")
            .body(bytes);
    }

    private String esc(Object val) {
        if (val == null) return "";
        var s = val.toString().replace("\"", "\\\"");
        return s.contains(",") || s.contains("\n") ? "\"" + s + "\"" : s;
    }
}
