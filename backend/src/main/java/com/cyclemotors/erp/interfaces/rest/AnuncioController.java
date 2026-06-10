package com.cyclemotors.erp.interfaces.rest;

import com.cyclemotors.erp.domain.anuncio.Anuncio;
import com.cyclemotors.erp.domain.anuncio.AnuncioRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;

@RestController
@RequestMapping("/api/anuncios")
public class AnuncioController {

    private final AnuncioRepository repo;

    public AnuncioController(AnuncioRepository repo) {
        this.repo = repo;
    }

    /** Público — retorna apenas anúncios ativos */
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listar() {
        return ResponseEntity.ok(repo.findAllAtivos().stream().map(this::toMap).toList());
    }

    /** Admin — retorna todos incluindo inativos */
    @GetMapping("/todos")
    public ResponseEntity<List<Map<String, Object>>> listarTodos() {
        return ResponseEntity.ok(repo.findAll().stream().map(this::toMap).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> buscar(@PathVariable UUID id) {
        return repo.findById(id)
                .map(a -> ResponseEntity.ok(toMap(a)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> criar(@RequestBody Map<String, Object> body) {
        var anuncio = new Anuncio(
                null,
                str(body, "titulo"),
                str(body, "descricao"),
                str(body, "marca"),
                str(body, "modelo"),
                intVal(body, "anoFabricacao"),
                body.get("anoModelo") != null ? intVal(body, "anoModelo") : null,
                decimal(body, "preco"),
                body.get("km") != null ? intVal(body, "km") : null,
                str(body, "cor"),
                str(body, "fotoUrl"),
                true,
                null
        );
        return ResponseEntity.ok(toMap(repo.save(anuncio)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> atualizar(
            @PathVariable UUID id,
            @RequestBody Map<String, Object> body) {
        return repo.findById(id).map(a -> {
            a.atualizar(
                    str(body, "titulo"),
                    str(body, "descricao"),
                    str(body, "marca"),
                    str(body, "modelo"),
                    intVal(body, "anoFabricacao"),
                    body.get("anoModelo") != null ? intVal(body, "anoModelo") : null,
                    decimal(body, "preco"),
                    body.get("km") != null ? intVal(body, "km") : null,
                    str(body, "cor"),
                    str(body, "fotoUrl")
            );
            if (body.containsKey("ativo")) {
                boolean ativo = Boolean.parseBoolean(body.get("ativo").toString());
                if (ativo) a.ativar(); else a.desativar();
            }
            return ResponseEntity.ok(toMap(repo.save(a)));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable UUID id) {
        if (repo.findById(id).isEmpty()) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private Map<String, Object> toMap(Anuncio a) {
        var m = new LinkedHashMap<String, Object>();
        m.put("id",            a.getId());
        m.put("titulo",        a.getTitulo());
        m.put("descricao",     a.getDescricao());
        m.put("marca",         a.getMarca());
        m.put("modelo",        a.getModelo());
        m.put("anoFabricacao", a.getAnoFabricacao());
        m.put("anoModelo",     a.getAnoModelo());
        m.put("preco",         a.getPreco());
        m.put("km",            a.getKm());
        m.put("cor",           a.getCor());
        m.put("fotoUrl",       a.getFotoUrl());
        m.put("ativo",         a.isAtivo());
        m.put("criadoEm",      a.getCriadoEm());
        return m;
    }

    private String str(Map<String, Object> m, String k) {
        Object v = m.get(k);
        return v != null ? v.toString() : null;
    }

    private int intVal(Map<String, Object> m, String k) {
        Object v = m.get(k);
        if (v instanceof Number n) return n.intValue();
        return Integer.parseInt(v.toString());
    }

    private BigDecimal decimal(Map<String, Object> m, String k) {
        Object v = m.get(k);
        if (v == null) return BigDecimal.ZERO;
        if (v instanceof Number n) return BigDecimal.valueOf(n.doubleValue());
        return new BigDecimal(v.toString());
    }
}
