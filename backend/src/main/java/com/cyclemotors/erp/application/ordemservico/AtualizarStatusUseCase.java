package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.OrdemServicoResponse;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import com.cyclemotors.erp.domain.ordemservico.StatusOrdemServico;
import com.cyclemotors.erp.infrastructure.email.EmailService;
import com.cyclemotors.erp.interfaces.rest.NotificacaoSSEController;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AtualizarStatusUseCase {

    private final OrdemServicoRepository repository;
    private final EmailService           emailService;
    private final JdbcTemplate           jdbc;

    public AtualizarStatusUseCase(OrdemServicoRepository repository,
                                  EmailService emailService,
                                  JdbcTemplate jdbc) {
        this.repository   = repository;
        this.emailService = emailService;
        this.jdbc         = jdbc;
    }

    @Transactional
    public OrdemServicoResponse execute(UUID osId, StatusOrdemServico novoStatus) {
        var os = repository.findById(osId)
                .orElseThrow(() -> new IllegalArgumentException("OS nao encontrada: " + osId));

        switch (novoStatus) {
            case EM_ANALISE           -> os.iniciarAnalise();
            case AGUARDANDO_APROVACAO -> os.aguardarAprovacao();
            case APROVADA             -> os.aprovar();
            case EM_EXECUCAO          -> os.iniciarExecucao();
            case FINALIZADA           -> os.finalizar();
            case ENTREGUE             -> os.entregar();
            case CANCELADA            -> os.cancelar();
            default -> throw new IllegalArgumentException("Transicao para " + novoStatus + " nao suportada aqui");
        }

        var salva = repository.save(os);

        // Dispara email ao cliente (falha silenciosamente se nao configurado)
        try {
            var rows = jdbc.queryForList("""
                SELECT u.email, c.nome FROM clientes c
                JOIN usuarios u ON u.id = c.usuario_id
                WHERE c.id = ?
            """, os.getClienteId());
            if (!rows.isEmpty()) {
                var email = (String) rows.get(0).get("email");
                var nome  = (String) rows.get(0).get("nome");
                emailService.enviarMudancaStatus(email, nome, osId, novoStatus.name());
            }
        } catch (Exception ignored) {}

        // Dispara SSE ao cliente em tempo real (falha silenciosamente)
        try {
            NotificacaoSSEController.notificar(os.getClienteId(), osId, novoStatus.name());
        } catch (Exception ignored) {}

        return OrdemServicoMapper.toResponse(salva);
    }
}
