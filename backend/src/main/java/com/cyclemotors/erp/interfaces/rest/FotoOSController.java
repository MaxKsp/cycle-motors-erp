package com.cyclemotors.erp.interfaces.rest;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/ordens-servico/{osId}/fotos")
public class FotoOSController {

    private final JdbcTemplate jdbc;

    public FotoOSController(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listar(@PathVariable UUID osId) {
        var rows = jdbc.queryForList(
            "SELECT id, os_id, nome_arquivo, tipo_mime, tamanho, descricao, criado_em " +
            "FROM fotos_os WHERE os_id = ? ORDER BY criado_em",
            osId);
        return ResponseEntity.ok(rows.stream().map(row -> {
            var m = new LinkedHashMap<String, Object>();
            m.put("id",           row.get("id").toString());
            m.put("osId",         row.get("os_id").toString());
            m.put("nomeArquivo",  row.get("nome_arquivo"));
            m.put("tipoMime",     row.get("tipo_mime"));
            m.put("tamanho",      row.get("tamanho"));
            m.put("descricao",    row.get("descricao"));
            m.put("criadoEm",     row.get("criado_em") != null ? row.get("criado_em").toString() : null);
            m.put("url",          "/api/ordens-servico/" + row.get("os_id") + "/fotos/" + row.get("id") + "/download");
            return (Map<String, Object>) m;
        }).toList());
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> upload(
            @PathVariable UUID osId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "descricao", required = false) String descricao) throws IOException {
        var id = UUID.randomUUID();
        jdbc.update(
            "INSERT INTO fotos_os (id, os_id, nome_arquivo, tipo_mime, tamanho, dados, descricao) VALUES (?,?,?,?,?,?,?)",
            id, osId,
            file.getOriginalFilename(),
            file.getContentType() != null ? file.getContentType() : "image/jpeg",
            file.getSize(),
            file.getBytes(),
            descricao);
        return ResponseEntity.status(201).body(Map.of(
            "id",          id.toString(),
            "nomeArquivo", file.getOriginalFilename(),
            "url",         "/api/ordens-servico/" + osId + "/fotos/" + id + "/download"
        ));
    }

    @GetMapping("/{fotoId}/download")
    public ResponseEntity<byte[]> download(
            @PathVariable UUID osId,
            @PathVariable UUID fotoId) {
        var rows = jdbc.queryForList(
            "SELECT dados, tipo_mime, nome_arquivo FROM fotos_os WHERE id=? AND os_id=?",
            fotoId, osId);
        if (rows.isEmpty()) return ResponseEntity.notFound().build();
        var row  = rows.get(0);
        var mime = (String) row.getOrDefault("tipo_mime", "image/jpeg");
        var nome = (String) row.getOrDefault("nome_arquivo", "foto");
        var data = (byte[]) row.get("dados");
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(mime))
            .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + nome + "\"")
            .body(data);
    }

    @DeleteMapping("/{fotoId}")
    public ResponseEntity<Void> deletar(@PathVariable UUID osId, @PathVariable UUID fotoId) {
        jdbc.update("DELETE FROM fotos_os WHERE id=? AND os_id=?", fotoId, osId);
        return ResponseEntity.noContent().build();
    }
}
