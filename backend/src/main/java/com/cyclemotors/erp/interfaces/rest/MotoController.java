package com.cyclemotors.erp.interfaces.rest;

import com.cyclemotors.erp.domain.moto.Moto;
import com.cyclemotors.erp.domain.moto.MotoRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/motos")
public class MotoController {

    private final MotoRepository motoRepository;

    public MotoController(MotoRepository motoRepository) {
        this.motoRepository = motoRepository;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> criar(@RequestBody Map<String, Object> body) {
        var clienteId  = UUID.fromString((String) body.get("clienteId"));
        var ano        = body.get("ano")        != null ? Integer.parseInt(body.get("ano").toString())        : null;
        var anoModelo  = body.get("anoModelo")  != null ? Integer.parseInt(body.get("anoModelo").toString())  : null;
        var moto = new Moto(null, clienteId,
                (String) body.get("marca"),
                (String) body.get("modelo"),
                ano, anoModelo,
                (String) body.get("placa"),
                (String) body.get("chassi"),
                (String) body.get("cor"),
                body.get("kmAtual") != null ? Integer.parseInt(body.get("kmAtual").toString()) : null);
        return ResponseEntity.ok(toMap(motoRepository.save(moto)));
    }

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<List<Map<String, Object>>> listarPorCliente(@PathVariable UUID clienteId) {
        return ResponseEntity.ok(motoRepository.findByClienteId(clienteId).stream().map(this::toMap).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> buscar(@PathVariable UUID id) {
        return motoRepository.findById(id)
                .map(m -> ResponseEntity.ok(toMap(m)))
                .orElse(ResponseEntity.notFound().build());
    }

    private Map<String, Object> toMap(Moto m) {
        var map = new LinkedHashMap<String, Object>();
        map.put("id",        m.getId().toString());
        map.put("clienteId", m.getClienteId().toString());
        map.put("marca",     m.getMarca());
        map.put("modelo",    m.getModelo());
        map.put("ano",       m.getAno()       != null ? m.getAno()       : 0);
        map.put("anoModelo", m.getAnoModelo() != null ? m.getAnoModelo() : 0);
        map.put("placa",     m.getPlaca()     != null ? m.getPlaca()     : "");
        map.put("cor",       m.getCor()       != null ? m.getCor()       : "");
        map.put("kmAtual",   m.getKmAtual()   != null ? m.getKmAtual()   : 0);
        map.put("ativa",     m.isAtiva());
        return map;
    }
}
