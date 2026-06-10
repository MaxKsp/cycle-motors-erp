package com.cyclemotors.erp.interfaces.rest;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/fornecedores")
public class FornecedorController {

    private final JdbcTemplate jdbc;

    public FornecedorController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    // ── Fornecedores ───────────────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listar(
            @RequestParam(defaultValue = "") String q) {
        var sql = q.isBlank()
            ? "SELECT * FROM fornecedores WHERE ativo=TRUE ORDER BY nome"
            : "SELECT * FROM fornecedores WHERE ativo=TRUE AND (LOWER(nome) LIKE LOWER(?) OR cnpj LIKE ?) ORDER BY nome";
        var rows = q.isBlank()
            ? jdbc.queryForList(sql)
            : jdbc.queryForList(sql, "%" + q + "%", "%" + q + "%");
        return ResponseEntity.ok(rows.stream().map(this::mapFornecedor).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> buscar(@PathVariable UUID id) {
        var rows = jdbc.queryForList("SELECT * FROM fornecedores WHERE id=?", id);
        if (rows.isEmpty()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(mapFornecedor(rows.get(0)));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> criar(@RequestBody Map<String, Object> body) {
        var id = UUID.randomUUID();
        jdbc.update(
            "INSERT INTO fornecedores (id,nome,cnpj,telefone,email,contato,observacoes) VALUES (?,?,?,?,?,?,?)",
            id, body.get("nome"), body.getOrDefault("cnpj",""),
            body.getOrDefault("telefone",""), body.getOrDefault("email",""),
            body.getOrDefault("contato",""), body.getOrDefault("observacoes",""));
        return ResponseEntity.status(201)
            .body(jdbc.queryForList("SELECT * FROM fornecedores WHERE id=?", id)
                .stream().findFirst().map(this::mapFornecedor).orElse(Map.of()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> atualizar(
            @PathVariable UUID id, @RequestBody Map<String, Object> body) {
        jdbc.update(
            "UPDATE fornecedores SET nome=?,cnpj=?,telefone=?,email=?,contato=?,observacoes=? WHERE id=?",
            body.get("nome"), body.getOrDefault("cnpj",""),
            body.getOrDefault("telefone",""), body.getOrDefault("email",""),
            body.getOrDefault("contato",""), body.getOrDefault("observacoes",""), id);
        return buscar(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> desativar(@PathVariable UUID id) {
        jdbc.update("UPDATE fornecedores SET ativo=FALSE WHERE id=?", id);
        return ResponseEntity.noContent().build();
    }

    // ── Pedidos de Compra ──────────────────────────────────────────────────────

    @GetMapping("/{fornecedorId}/pedidos")
    public ResponseEntity<List<Map<String, Object>>> pedidos(@PathVariable UUID fornecedorId) {
        var rows = jdbc.queryForList(
            "SELECT * FROM pedidos_compra WHERE fornecedor_id=? ORDER BY criado_em DESC", fornecedorId);
        return ResponseEntity.ok(rows.stream().map(this::mapPedido).toList());
    }

    @GetMapping("/pedidos")
    public ResponseEntity<List<Map<String, Object>>> todosPedidos(
            @RequestParam(defaultValue = "") String status) {
        var sql = status.isBlank()
            ? "SELECT p.*, f.nome AS fornecedor_nome FROM pedidos_compra p JOIN fornecedores f ON f.id=p.fornecedor_id ORDER BY p.criado_em DESC"
            : "SELECT p.*, f.nome AS fornecedor_nome FROM pedidos_compra p JOIN fornecedores f ON f.id=p.fornecedor_id WHERE p.status=? ORDER BY p.criado_em DESC";
        var rows = status.isBlank() ? jdbc.queryForList(sql) : jdbc.queryForList(sql, status);
        return ResponseEntity.ok(rows.stream().map(row -> {
            var m = mapPedido(row);
            m.put("fornecedorNome", row.get("fornecedor_nome"));
            return m;
        }).toList());
    }

    @PostMapping("/pedidos")
    public ResponseEntity<Map<String, Object>> criarPedido(@RequestBody Map<String, Object> body) {
        var id = UUID.randomUUID();
        var fornecedorId = UUID.fromString((String) body.get("fornecedorId"));
        jdbc.update(
            "INSERT INTO pedidos_compra (id,fornecedor_id,numero,status,observacoes) VALUES (?,?,?,?,?)",
            id, fornecedorId,
            body.getOrDefault("numero", ""),
            body.getOrDefault("status", "RASCUNHO"),
            body.getOrDefault("observacoes", ""));

        @SuppressWarnings("unchecked")
        var itens = (List<Map<String, Object>>) body.getOrDefault("itens", List.of());
        for (var item : itens) {
            jdbc.update(
                "INSERT INTO itens_pedido_compra (id,pedido_id,descricao,quantidade,unidade,valor_unitario) VALUES (?,?,?,?,?,?)",
                UUID.randomUUID(), id,
                item.get("descricao"),
                Integer.parseInt(item.getOrDefault("quantidade","1").toString()),
                item.getOrDefault("unidade","un"),
                new BigDecimal(item.getOrDefault("valorUnitario","0").toString()));
        }
        recalcularTotal(id);
        return ResponseEntity.status(201).body(buscarPedidoPorId(id));
    }

    @PutMapping("/pedidos/{id}/status")
    public ResponseEntity<Map<String, Object>> atualizarStatus(
            @PathVariable UUID id, @RequestBody Map<String, Object> body) {
        jdbc.update(
            "UPDATE pedidos_compra SET status=?, atualizado_em=NOW() WHERE id=?",
            body.get("status"), id);
        return ResponseEntity.ok(buscarPedidoPorId(id));
    }

    @DeleteMapping("/pedidos/{id}")
    public ResponseEntity<Void> cancelarPedido(@PathVariable UUID id) {
        jdbc.update("UPDATE pedidos_compra SET status='CANCELADO', atualizado_em=NOW() WHERE id=?", id);
        return ResponseEntity.noContent().build();
    }

    // ── Helpers ────────────────────────────────────────────────────────────────

    private void recalcularTotal(UUID pedidoId) {
        jdbc.update(
            "UPDATE pedidos_compra SET valor_total = " +
            "(SELECT COALESCE(SUM(valor_total),0) FROM itens_pedido_compra WHERE pedido_id=?) WHERE id=?",
            pedidoId, pedidoId);
    }

    private Map<String, Object> buscarPedidoPorId(UUID id) {
        var rows = jdbc.queryForList("SELECT * FROM pedidos_compra WHERE id=?", id);
        return rows.isEmpty() ? Map.of() : mapPedido(rows.get(0));
    }

    private Map<String, Object> mapFornecedor(Map<String, Object> row) {
        var m = new LinkedHashMap<String, Object>();
        m.put("id",          row.get("id").toString());
        m.put("nome",        row.get("nome"));
        m.put("cnpj",        row.get("cnpj"));
        m.put("telefone",    row.get("telefone"));
        m.put("email",       row.get("email"));
        m.put("contato",     row.get("contato"));
        m.put("observacoes", row.get("observacoes"));
        m.put("ativo",       row.get("ativo"));
        return m;
    }

    private Map<String, Object> mapPedido(Map<String, Object> row) {
        var m = new LinkedHashMap<String, Object>();
        m.put("id",            row.get("id").toString());
        m.put("fornecedorId",  row.get("fornecedor_id").toString());
        m.put("numero",        row.get("numero"));
        m.put("status",        row.get("status"));
        m.put("observacoes",   row.get("observacoes"));
        m.put("valorTotal",    row.get("valor_total"));
        m.put("criadoEm",      row.get("criado_em") != null ? row.get("criado_em").toString() : null);
        m.put("atualizadoEm",  row.get("atualizado_em") != null ? row.get("atualizado_em").toString() : null);
        return m;
    }
}
