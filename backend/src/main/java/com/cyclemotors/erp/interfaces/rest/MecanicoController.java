package com.cyclemotors.erp.interfaces.rest;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/mecanicos")
public class MecanicoController {

    private final JdbcTemplate jdbc;

    public MecanicoController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listar() {
        var lista = jdbc.queryForList("""
            SELECT m.id, m.nome, m.especialidade,
                   COUNT(os.id) FILTER (WHERE os.status NOT IN ('FINALIZADA','ENTREGUE','CANCELADA')) AS os_ativas
            FROM mecanicos m
            LEFT JOIN ordens_servico os ON os.mecanico_id = m.usuario_id
            WHERE m.ativo = true
            GROUP BY m.id, m.nome, m.especialidade
            ORDER BY m.nome
        """);
        return ResponseEntity.ok(lista.stream().map(row -> {
            var m = new java.util.LinkedHashMap<String, Object>();
            m.put("id",           row.get("id").toString());
            m.put("nome",         row.get("nome"));
            m.put("especialidade",row.get("especialidade"));
            m.put("osAtivas",     row.get("os_ativas"));
            return (Map<String, Object>) m;
        }).toList());
    }

    @GetMapping("/{id}/prazo")
    public ResponseEntity<Map<String, Object>> prazoSugerido(@PathVariable UUID id) {
        var count = jdbc.queryForObject("""
            SELECT COUNT(*) FROM ordens_servico
            WHERE mecanico_id = ? AND status NOT IN ('FINALIZADA','ENTREGUE','CANCELADA')
        """, Long.class, id);
        long fila  = count == null ? 0 : count;
        var  prazo = java.time.LocalDate.now().plusDays(Math.max(1, fila + 1));
        return ResponseEntity.ok(Map.of("prazoSugerido", prazo.toString(), "osNaFila", fila));
    }
}
