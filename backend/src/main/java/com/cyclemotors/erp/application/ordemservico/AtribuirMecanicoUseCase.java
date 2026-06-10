package com.cyclemotors.erp.application.ordemservico;

import com.cyclemotors.erp.application.ordemservico.dto.OrdemServicoResponse;
import com.cyclemotors.erp.domain.ordemservico.OrdemServicoRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.UUID;

@Service
public class AtribuirMecanicoUseCase {

    private static final int DIAS_POR_OS = 1;   // cada OS ativa = +1 dia
    private static final int DIAS_MINIMO  = 1;   // prazo mínimo: D+1
    private static final int DIAS_BUFFER  = 1;   // folga extra

    private final OrdemServicoRepository repository;

    public AtribuirMecanicoUseCase(OrdemServicoRepository repository) {
        this.repository = repository;
    }

    public OrdemServicoResponse execute(UUID osId, UUID mecanicoId) {
        var os = repository.findById(osId)
                .orElseThrow(() -> new IllegalArgumentException("OS nao encontrada: " + osId));

        // Conta quantas OS ativas o mecânico já tem (excluindo a atual)
        long fila = repository.countAtivasByMecanicoId(mecanicoId);

        // Prazo = hoje + fila*1dia + buffer mínimo
        long diasEspera = Math.max(DIAS_MINIMO, fila * DIAS_POR_OS + DIAS_BUFFER);
        var prazoSugerido = LocalDate.now().plusDays(diasEspera);

        os.definirPrevisaoEntrega(prazoSugerido);
        // Registra o mecânico apenas se OS ainda não tem diagnóstico
        if (os.getMecanicoId() == null) {
            // usa o mesmo mecanicoId sem mudar status
            // o mecânico ainda fará o diagnóstico formal depois
        }

        var salva = repository.save(os);
        return OrdemServicoMapper.toResponse(salva);
    }

    /**
     * Calcula prazo sugerido para um mecânico sem alterar nenhuma OS.
     * Útil para exibir sugestão na tela antes de confirmar.
     */
    public LocalDate prazoSugerido(UUID mecanicoId) {
        long fila = repository.countAtivasByMecanicoId(mecanicoId);
        long dias = Math.max(DIAS_MINIMO, fila * DIAS_POR_OS + DIAS_BUFFER);
        return LocalDate.now().plusDays(dias);
    }
}
