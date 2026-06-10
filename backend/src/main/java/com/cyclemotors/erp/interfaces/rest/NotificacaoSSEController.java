package com.cyclemotors.erp.interfaces.rest;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Endpoint SSE para notificacoes em tempo real.
 * Clientes se registram em GET /api/notificacoes/stream?clienteId={id}
 * e recebem eventos quando o status de suas OS muda.
 */
@RestController
@RequestMapping("/api/notificacoes")
public class NotificacaoSSEController {

    // clienteId -> emitter
    private static final Map<UUID, SseEmitter> EMITTERS = new ConcurrentHashMap<>();

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter stream(@RequestParam UUID clienteId) {
        // Timeout generoso: 30 minutos
        SseEmitter emitter = new SseEmitter(30 * 60 * 1000L);

        EMITTERS.put(clienteId, emitter);

        emitter.onCompletion(() -> EMITTERS.remove(clienteId));
        emitter.onTimeout(()    -> EMITTERS.remove(clienteId));
        emitter.onError(e      -> EMITTERS.remove(clienteId));

        // Ping inicial para confirmar conexao
        try {
            emitter.send(SseEmitter.event().name("ping").data("conectado"));
        } catch (IOException e) {
            EMITTERS.remove(clienteId);
        }

        return emitter;
    }

    /**
     * Chamado internamente quando um status de OS muda.
     * Envia o evento apenas para o cliente dono da OS.
     */
    public static void notificar(UUID clienteId, UUID osId, String novoStatus) {
        SseEmitter emitter = EMITTERS.get(clienteId);
        if (emitter == null) return;
        try {
            emitter.send(SseEmitter.event()
                .name("status-os")
                .data("{\"osId\":\"" + osId + "\",\"status\":\"" + novoStatus + "\"}"));
        } catch (Exception e) {
            EMITTERS.remove(clienteId);
        }
    }
}
