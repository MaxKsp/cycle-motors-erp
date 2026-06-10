package com.cyclemotors.erp.infrastructure.whatsapp;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

/**
 * Integração com Evolution API (WhatsApp).
 * Configure app.whatsapp.enabled=true e as demais propriedades no application.yml
 * ou via variáveis de ambiente para ativar.
 */
@Service
public class WhatsAppService {

    private static final Logger log = LoggerFactory.getLogger(WhatsAppService.class);

    @Value("${app.whatsapp.enabled:false}")
    private boolean enabled;

    @Value("${app.whatsapp.api-url:http://localhost:8081}")
    private String apiUrl;

    @Value("${app.whatsapp.api-key:}")
    private String apiKey;

    @Value("${app.whatsapp.instance:cyclemotors}")
    private String instance;

    private final RestTemplate restTemplate = new RestTemplate();

    /**
     * Envia mensagem de texto simples via WhatsApp.
     *
     * @param telefone número com DDI, ex: "5511999998888"
     * @param mensagem texto da mensagem
     */
    public void enviar(String telefone, String mensagem) {
        if (!enabled) {
            log.debug("[WhatsApp] desabilitado — mensagem não enviada para {}", telefone);
            return;
        }
        try {
            var url = apiUrl + "/message/sendText/" + instance;
            var headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("apikey", apiKey);

            var body = Map.of(
                "number", sanitizarTelefone(telefone),
                "textMessage", Map.of("text", mensagem)
            );

            var response = restTemplate.exchange(
                url, HttpMethod.POST,
                new HttpEntity<>(body, headers),
                String.class);

            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("[WhatsApp] mensagem enviada para {}", telefone);
            } else {
                log.warn("[WhatsApp] resposta inesperada {}: {}", response.getStatusCode(), response.getBody());
            }
        } catch (Exception e) {
            log.error("[WhatsApp] falha ao enviar para {}: {}", telefone, e.getMessage());
            // Degradação graciosa — não lança exceção
        }
    }

    public void enviarMudancaStatus(String telefone, String nomeCliente,
                                     String moto, String status, String observacao) {
        if (!enabled) return;
        var emoji = switch (status) {
            case "EM_ANALISE"            -> "🔍";
            case "AGUARDANDO_APROVACAO"  -> "⏳";
            case "APROVADA"             -> "✅";
            case "EM_EXECUCAO"          -> "🔧";
            case "FINALIZADA"           -> "🏁";
            case "ENTREGUE"             -> "🎉";
            case "CANCELADA"            -> "❌";
            default                     -> "📋";
        };
        var statusLabel = status.replace('_', ' ');
        var msg = String.format(
            "%s Olá %s! Sua %s teve o status atualizado para *%s*.",
            emoji, nomeCliente, moto, statusLabel);
        if (observacao != null && !observacao.isBlank()) {
            msg += "\n\n_" + observacao + "_";
        }
        msg += "\n\n— Cycle Motors 🏍️";
        enviar(telefone, msg);
    }

    public void enviarLembrete(String telefone, String nomeCliente,
                                String moto, String tipoServico) {
        if (!enabled) return;
        var msg = String.format(
            "🔔 Olá %s! Sua %s está próxima do prazo de *%s*.\n\n" +
            "Agende agora e evite imprevistos! 🏍️\n— Cycle Motors",
            nomeCliente, moto, tipoServico);
        enviar(telefone, msg);
    }

    private String sanitizarTelefone(String telefone) {
        return telefone == null ? "" : telefone.replaceAll("[^0-9]", "");
    }
}
