package com.cyclemotors.erp.infrastructure.email;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${app.mail.enabled:false}") private boolean enabled;
    @Value("${app.mail.from:noreply@cyclemotors.com.br}") private String from;

    public EmailService(JavaMailSender mailSender) { this.mailSender = mailSender; }

    public void enviarMudancaStatus(String emailCliente, String nomeCliente,
                                    UUID osId, String statusNovo) {
        if (!enabled || emailCliente == null || emailCliente.isBlank()) return;
        try {
            var msg    = mailSender.createMimeMessage();
            var helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setFrom(from);
            helper.setTo(emailCliente);
            helper.setSubject("Cycle Motors \u2014 Atualizacao da sua OS #" + osId.toString().substring(0, 8).toUpperCase());
            helper.setText(buildStatusHtml(nomeCliente, osId, statusNovo), true);
            mailSender.send(msg);
            log.info("Email enviado para {} \u2014 OS {} \u2192 {}", emailCliente, osId, statusNovo);
        } catch (Exception e) {
            log.warn("Falha ao enviar email para {}: {}", emailCliente, e.getMessage());
        }
    }

    public void enviarLembrete(String emailCliente, String nomeCliente,
                               String moto, String tipoServico) {
        if (!enabled || emailCliente == null || emailCliente.isBlank()) return;
        try {
            var msg    = mailSender.createMimeMessage();
            var helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setFrom(from);
            helper.setTo(emailCliente);
            helper.setSubject("Cycle Motors \u2014 Lembrete de manutencao: " + tipoServico);
            helper.setText(buildLembreteHtml(nomeCliente, moto, tipoServico), true);
            mailSender.send(msg);
            log.info("Lembrete enviado para {} \u2014 {} / {}", emailCliente, moto, tipoServico);
        } catch (Exception e) {
            log.warn("Falha ao enviar lembrete para {}: {}", emailCliente, e.getMessage());
        }
    }

    private String buildStatusHtml(String nome, UUID osId, String status) {
        String label = switch (status) {
            case "EM_ANALISE"           -> "Em Analise";
            case "AGUARDANDO_APROVACAO" -> "Aguardando sua Aprovacao";
            case "APROVADA"             -> "Aprovada";
            case "EM_EXECUCAO"          -> "Em Execucao";
            case "FINALIZADA"           -> "Finalizada";
            case "ENTREGUE"             -> "Entregue";
            case "CANCELADA"            -> "Cancelada";
            default                     -> status;
        };
        String cor = switch (status) {
            case "APROVADA","FINALIZADA","ENTREGUE" -> "#22c55e";
            case "CANCELADA"                        -> "#ef4444";
            case "AGUARDANDO_APROVACAO"             -> "#f97316";
            default                                 -> "#3b82f6";
        };
        return "<div style=\"font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#111;color:#e5e5e5;border-radius:12px;overflow:hidden\">" +
               "<div style=\"background:#dc2626;padding:24px 32px\"><h1 style=\"margin:0;color:#fff;font-size:22px\">Cycle Motors</h1></div>" +
               "<div style=\"padding:32px\"><p>Ola, <strong>" + nome + "</strong>!</p>" +
               "<p>Sua OS <strong>#" + osId.toString().substring(0, 8).toUpperCase() + "</strong> foi atualizada:</p>" +
               "<div style=\"background:#1a1a1a;border-left:4px solid " + cor + ";border-radius:8px;padding:16px 20px;margin:24px 0\">" +
               "<span style=\"color:" + cor + ";font-size:18px;font-weight:bold\">" + label + "</span></div>" +
               "<p style=\"color:#999;font-size:14px\">Acesse o portal do cliente para mais detalhes.</p></div>" +
               "<div style=\"background:#1a1a1a;padding:16px 32px;text-align:center;color:#666;font-size:12px\">Cycle Motors ERP</div></div>";
    }

    private String buildLembreteHtml(String nome, String moto, String tipoServico) {
        return "<div style=\"font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#111;color:#e5e5e5;border-radius:12px;overflow:hidden\">" +
               "<div style=\"background:#dc2626;padding:24px 32px\"><h1 style=\"margin:0;color:#fff;font-size:22px\">Cycle Motors</h1></div>" +
               "<div style=\"padding:32px\">" +
               "<p>Ola, <strong>" + nome + "</strong>!</p>" +
               "<p>Sua moto <strong>" + moto + "</strong> esta proxima do prazo de manutencao:</p>" +
               "<div style=\"background:#1a1a1a;border-left:4px solid #f59e0b;border-radius:8px;padding:16px 20px;margin:24px 0\">" +
               "<span style=\"color:#f59e0b;font-size:18px;font-weight:bold\">" + tipoServico + "</span></div>" +
               "<p>Agende sua revisao com a Cycle Motors e mantenha sua moto sempre em dia!</p></div>" +
               "<div style=\"background:#1a1a1a;padding:16px 32px;text-align:center;color:#666;font-size:12px\">Cycle Motors ERP</div></div>";
    }
}
