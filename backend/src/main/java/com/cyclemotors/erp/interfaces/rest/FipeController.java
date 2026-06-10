package com.cyclemotors.erp.interfaces.rest;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/api/fipe")
public class FipeController {

    private static final String V1 = "https://parallelum.com.br/fipe/api/v1/motos";

    private final RestTemplate restTemplate;

    public FipeController(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    @GetMapping("/marcas")
    public ResponseEntity<Object> marcas() {
        return proxy(V1 + "/marcas");
    }

    @GetMapping("/marcas/{cod}/modelos")
    public ResponseEntity<Object> modelos(@PathVariable String cod) {
        return proxy(V1 + "/marcas/" + cod + "/modelos");
    }

    @GetMapping("/marcas/{marc}/modelos/{mod}/anos")
    public ResponseEntity<Object> anos(@PathVariable String marc,
                                       @PathVariable String mod) {
        return proxy(V1 + "/marcas/" + marc + "/modelos/" + mod + "/anos");
    }

    /**
     * Retorna detalhes completos do veículo (Marca, Modelo, AnoModelo, Combustivel).
     * Usado pelo frontend para auto-preencher campos após seleção do ano.
     */
    @GetMapping("/marcas/{marc}/modelos/{mod}/anos/{ano}/detalhe")
    public ResponseEntity<Object> detalhe(@PathVariable String marc,
                                          @PathVariable String mod,
                                          @PathVariable String ano) {
        return proxy(V1 + "/marcas/" + marc + "/modelos/" + mod + "/anos/" + ano);
    }

    private ResponseEntity<Object> proxy(String url) {
        try {
            Object result = restTemplate.getForObject(url, Object.class);
            if (result == null) return ResponseEntity.status(502).build();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.status(502).body(
                    java.util.Map.of("erro", "FIPE indisponível: " + e.getMessage())
            );
        }
    }
}
