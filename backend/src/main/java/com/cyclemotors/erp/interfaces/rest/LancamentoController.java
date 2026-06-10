package com.cyclemotors.erp.interfaces.rest;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/lancamentos")
public class LancamentoController {

    private final JdbcTemplate jdbc;

    public LancamentoController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> listar(
            @RequestParam(required = false) String dataInicio,
            @RequestParam(required = false) String dataFim,
            @RequestParam(required = false) String tipo) {

        var where = new StringBuilder("WHERE 1=1");
        var params = new java.util.ArrayList<>();

        if (dataInicio != null) { where.append(" AND data_lancamento >= ?"); params.add(LocalDate.parse(dataInicio)); }
        if (dataFim    != null) { where.append(" AND data_lancamento <= ?"); params.add(LocalDate.parse(dataFim)); }
        if (tipo       != null) { where.append(" AND tipo = ?");             params.add(tipo.toUpperCase()); }

        var lista = jdbc.queryForList(
            "SELECT id, os_id, tipo, descricao, valor, forma_pagamento, data_lancamento, criado_em FROM lancamentos "
            + where + " ORDER BY data_lancamento DESC LIMIT 200",
            params.toArray());

        var totais = jdbc.queryForMap("""
            SELECT
              COALESCE(SUM(valor) FILTER (WHERE tipo='RECEITA'),  0) AS total_receitas,
              COALESCE(SUM(valor) FILTER (WHERE tipo='DESPESA'),  0) AS total_despesas,
              COALESCE(SUM(CASE WHEN tipo='RECEITA' THEN valor ELSE -valor END), 0) AS saldo
            FROM lancamentos
        """ + where.toString().replace("WHERE 1=1", ""));

        var result = new LinkedHashMap<String, Object>();
        result.put("lancamentos",   lista.stream().map(this::mapRow).toList());
        result.put("totalReceitas", totais.get("total_receitas"));
        result.put("totalDespesas", totais.get("total_despesas"));
        result.put("saldo",         totais.get("saldo"));
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> criar(@RequestBody Map<String, Object> body) {
        var id = UUID.randomUUID();
        var osId = body.get("osId") != null ? UUID.fromString(body.get("osId").toString()) : null;
        var tipo = body.get("tipo").toString().toUpperCase();
        var descricao = body.get("descricao").toString();
        var valor = new BigDecimal(body.get("valor").toString());
        var forma = body.getOrDefault("formaPagamento", null);
        var data  = body.get("dataLancamento") != null
                ? LocalDate.parse(body.get("dataLancamento").toString())
                : LocalDate.now();

        jdbc.update("""
            INSERT INTO lancamentos (id, os_id, tipo, descricao, valor, forma_pagamento, data_lancamento, criado_em)
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
        """, id, osId, tipo, descricao, valor, forma != null ? forma.toString() : null, data);

        return ResponseEntity.status(201).body(Map.of("id", id.toString(), "mensagem", "Lançamento criado"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable UUID id) {
        jdbc.update("DELETE FROM lancamentos WHERE id = ?", id);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> mapRow(Map<String, Object> row) {
        var m = new LinkedHashMap<String, Object>();
        m.put("id",             row.get("id").toString());
        m.put("osId",           row.get("os_id") != null ? row.get("os_id").toString() : null);
        m.put("tipo",           row.get("tipo"));
        m.put("descricao",      row.get("descricao"));
        m.put("valor",          row.get("valor"));
        m.put("formaPagamento", row.get("forma_pagamento"));
        m.put("dataLancamento", row.get("data_lancamento") != null ? row.get("data_lancamento").toString() : null);
        m.put("criadoEm",       row.get("criado_em") != null ? row.get("criado_em").toString() : null);
        return m;
    }
}
