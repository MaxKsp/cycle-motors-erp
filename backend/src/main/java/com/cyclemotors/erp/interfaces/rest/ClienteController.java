package com.cyclemotors.erp.interfaces.rest;

import com.cyclemotors.erp.domain.cliente.Cliente;
import com.cyclemotors.erp.domain.cliente.ClienteRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteRepository clienteRepository;
    private final JdbcTemplate      jdbc;

    public ClienteController(ClienteRepository clienteRepository, JdbcTemplate jdbc) {
        this.clienteRepository = clienteRepository;
        this.jdbc              = jdbc;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listar() {
        var rows = jdbc.queryForList("""
            SELECT c.id, c.nome, c.cpf, c.telefone, c.email, u.criado_em
            FROM clientes c JOIN usuarios u ON u.id = c.usuario_id
            ORDER BY c.nome
        """);
        return ResponseEntity.ok(rows.stream().map(row -> {
            var m = new LinkedHashMap<String, Object>();
            m.put("id",       row.get("id").toString());
            m.put("nome",     row.get("nome"));
            m.put("cpf",      row.get("cpf"));
            m.put("telefone", row.get("telefone"));
            m.put("email",    row.get("email"));
            m.put("criadoEm", row.get("criado_em") != null ? row.get("criado_em").toString() : null);
            return (Map<String, Object>) m;
        }).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> buscar(@PathVariable UUID id) {
        return clienteRepository.findById(id)
                .map(c -> ResponseEntity.ok(toMap(c)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> criar(@RequestBody Map<String, Object> body) {
        var usuarioId = body.get("usuarioId") != null ? UUID.fromString(body.get("usuarioId").toString()) : UUID.randomUUID();
        var cliente = new Cliente(
                null, usuarioId,
                (String) body.get("nome"),
                (String) body.get("cpf"),
                (String) body.getOrDefault("telefone", ""),
                (String) body.get("email")
        );
        return ResponseEntity.status(201).body(toMap(clienteRepository.save(cliente)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> atualizar(
            @PathVariable UUID id,
            @RequestBody Map<String, Object> body) {
        return clienteRepository.findById(id).map(c -> {
            c.atualizar(
                (String) body.getOrDefault("nome",     c.getNome()),
                (String) body.getOrDefault("telefone", c.getTelefone())
            );
            return ResponseEntity.ok(toMap(clienteRepository.save(c)));
        }).orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> toMap(Cliente c) {
        var m = new LinkedHashMap<String, Object>();
        m.put("id",       c.getId().toString());
        m.put("nome",     c.getNome());
        m.put("cpf",      c.getCpf());
        m.put("telefone", c.getTelefone());
        m.put("email",    c.getEmail());
        m.put("criadoEm", null);
        return m;
    }
}
