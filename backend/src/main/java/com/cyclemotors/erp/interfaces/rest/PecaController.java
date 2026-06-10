package com.cyclemotors.erp.interfaces.rest;

import com.cyclemotors.erp.domain.peca.Peca;
import com.cyclemotors.erp.domain.peca.PecaRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/pecas")
public class PecaController {

    private final PecaRepository pecaRepository;

    public PecaController(PecaRepository pecaRepository) {
        this.pecaRepository = pecaRepository;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listar() {
        return ResponseEntity.ok(pecaRepository.findAll().stream().map(this::toMap).toList());
    }

    @GetMapping("/estoque-baixo")
    public ResponseEntity<List<Map<String, Object>>> estoqueBaixo() {
        return ResponseEntity.ok(pecaRepository.findEstoqueBaixo().stream().map(this::toMap).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> buscar(@PathVariable UUID id) {
        return pecaRepository.findById(id)
                .map(p -> ResponseEntity.ok(toMap(p)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> criar(@RequestBody Map<String, Object> body) {
        var peca = new Peca(
                null,
                (String) body.get("nome"),
                (String) body.getOrDefault("codigo", null),
                (String) body.getOrDefault("categoria", null),
                (String) body.getOrDefault("unidade", "UN"),
                new BigDecimal(body.get("valorUnitario").toString()),
                body.get("estoqueAtual") != null ? Integer.parseInt(body.get("estoqueAtual").toString()) : 0,
                body.get("estoqueMinimo") != null ? Integer.parseInt(body.get("estoqueMinimo").toString()) : 2
        );
        return ResponseEntity.ok(toMap(pecaRepository.save(peca)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> atualizar(
            @PathVariable UUID id,
            @RequestBody Map<String, Object> body) {
        var peca = pecaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Peça não encontrada: " + id));
        peca.atualizar(
                (String) body.get("nome"),
                (String) body.getOrDefault("codigo", null),
                (String) body.getOrDefault("categoria", null),
                (String) body.getOrDefault("unidade", "UN"),
                new BigDecimal(body.get("valorUnitario").toString()),
                body.get("estoqueMinimo") != null ? Integer.parseInt(body.get("estoqueMinimo").toString()) : 2
        );
        return ResponseEntity.ok(toMap(pecaRepository.save(peca)));
    }

    /** delta positivo = entrada, negativo = saída */
    @PatchMapping("/{id}/estoque")
    public ResponseEntity<Map<String, Object>> ajustarEstoque(
            @PathVariable UUID id,
            @RequestParam int delta) {
        var peca = pecaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Peça não encontrada: " + id));
        peca.ajustarEstoque(delta);
        return ResponseEntity.ok(toMap(pecaRepository.save(peca)));
    }

    private Map<String, Object> toMap(Peca p) {
        var m = new LinkedHashMap<String, Object>();
        m.put("id",            p.getId().toString());
        m.put("nome",          p.getNome());
        m.put("codigo",        p.getCodigo());
        m.put("categoria",     p.getCategoria());
        m.put("unidade",       p.getUnidade());
        m.put("valorUnitario", p.getValorUnitario());
        m.put("estoqueAtual",  p.getEstoqueAtual());
        m.put("estoqueMinimo", p.getEstoqueMinimo());
        m.put("ativa",         p.isAtiva());
        m.put("estoqueBaixo",  p.estoqueBaixo());
        return m;
    }
}
