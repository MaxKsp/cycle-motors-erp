package com.cyclemotors.erp.interfaces.rest;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final JdbcTemplate jdbc;

    public DashboardController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // ── GET /api/dashboard ────────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<Map<String, Object>> dashboard() {
        var result = new LinkedHashMap<String, Object>();

        var porStatusList = jdbc.queryForList(
                "SELECT status, COUNT(*) AS total FROM ordens_servico GROUP BY status");
        var porStatusMap = new LinkedHashMap<String, Long>();
        for (var row : porStatusList)
            porStatusMap.put((String) row.get("status"), ((Number) row.get("total")).longValue());
        result.put("osPorStatus", porStatusMap);

        var totaisRow = jdbc.queryForMap(
            "SELECT COUNT(*) AS total_os," +
            "  COUNT(*) FILTER (WHERE status NOT IN ('FINALIZADA','ENTREGUE','CANCELADA')) AS os_ativas," +
            "  COUNT(*) FILTER (WHERE status = 'ENTREGUE') AS os_entregues," +
            "  COALESCE(SUM(" +
            "    (SELECT COALESCE(SUM(valor_unitario * quantidade), 0) FROM itens_servico WHERE os_id = os.id) +" +
            "    (SELECT COALESCE(SUM(valor_unitario * quantidade), 0) FROM itens_peca    WHERE os_id = os.id)" +
            "  ), 0) AS receita_total" +
            " FROM ordens_servico os");
        var totais = new LinkedHashMap<String, Object>();
        totais.put("totalOs",      ((Number) totaisRow.get("total_os")).longValue());
        totais.put("osAtivas",     ((Number) totaisRow.get("os_ativas")).longValue());
        totais.put("osEntregues",  ((Number) totaisRow.get("os_entregues")).longValue());
        totais.put("receitaTotal", totaisRow.get("receita_total"));
        result.put("totais", totais);

        var receitaRaw = jdbc.queryForList(
            "SELECT EXTRACT(MONTH FROM os.criada_em)::int AS mes," +
            "  COALESCE(SUM(" +
            "    (SELECT COALESCE(SUM(valor_unitario * quantidade), 0) FROM itens_servico WHERE os_id = os.id) +" +
            "    (SELECT COALESCE(SUM(valor_unitario * quantidade), 0) FROM itens_peca    WHERE os_id = os.id)" +
            "  ), 0) AS total" +
            " FROM ordens_servico os" +
            " WHERE os.criada_em >= NOW() - INTERVAL '6 months'" +
            "   AND os.status IN ('FINALIZADA','ENTREGUE')" +
            " GROUP BY EXTRACT(MONTH FROM os.criada_em)" +
            " ORDER BY mes");
        result.put("receitaMensal", receitaRaw);

        var topServicos = jdbc.queryForList(
            "SELECT descricao, SUM(quantidade) AS quantidade," +
            "  SUM(valor_unitario * quantidade) AS total" +
            " FROM itens_servico GROUP BY descricao ORDER BY quantidade DESC LIMIT 5");
        result.put("topServicos", topServicos);

        var topPecas = jdbc.queryForList(
            "SELECT ip.descricao, SUM(ip.quantidade) AS quantidade," +
            "  SUM(ip.valor_unitario * ip.quantidade) AS total" +
            " FROM itens_peca ip GROUP BY ip.descricao ORDER BY quantidade DESC LIMIT 5");
        result.put("topPecas", topPecas);

        var alertas = jdbc.queryForList(
            "SELECT id, nome, unidade, estoque_atual, estoque_minimo" +
            " FROM pecas WHERE estoque_atual <= estoque_minimo AND ativa = true" +
            " ORDER BY estoque_atual ASC");
        var alertasMapped = alertas.stream().map(row -> {
            var m = new LinkedHashMap<String, Object>();
            m.put("id",           row.get("id").toString());
            m.put("nome",         row.get("nome"));
            m.put("unidade",      row.get("unidade"));
            m.put("estoqueAtual", row.get("estoque_atual"));
            m.put("estoqueMinimo",row.get("estoque_minimo"));
            return (Map<String, Object>) m;
        }).toList();
        result.put("alertasEstoque", alertasMapped);

        var abertasHoje = jdbc.queryForObject(
                "SELECT COUNT(*) FROM ordens_servico WHERE DATE(criada_em) = CURRENT_DATE",
                Long.class);
        result.put("abertasHoje", abertasHoje);

        return ResponseEntity.ok(result);
    }

    // ── GET /api/dashboard/os-por-dia?dias=30 ────────────────────────────────

    @GetMapping("/os-por-dia")
    public ResponseEntity<List<Map<String, Object>>> osPorDia(
            @RequestParam(defaultValue = "30") int dias) {

        var rows = jdbc.queryForList(
            "SELECT DATE(criada_em)::text AS dia, COUNT(*) AS total," +
            "  COUNT(*) FILTER (WHERE status = 'ABERTA')               AS aberta," +
            "  COUNT(*) FILTER (WHERE status = 'EM_ANALISE')           AS em_analise," +
            "  COUNT(*) FILTER (WHERE status = 'AGUARDANDO_APROVACAO') AS aguardando," +
            "  COUNT(*) FILTER (WHERE status = 'APROVADA')             AS aprovada," +
            "  COUNT(*) FILTER (WHERE status = 'EM_EXECUCAO')          AS em_execucao," +
            "  COUNT(*) FILTER (WHERE status = 'FINALIZADA')           AS finalizada," +
            "  COUNT(*) FILTER (WHERE status = 'ENTREGUE')             AS entregue," +
            "  COUNT(*) FILTER (WHERE status = 'CANCELADA')            AS cancelada" +
            " FROM ordens_servico" +
            " WHERE criada_em >= CURRENT_DATE - (? * INTERVAL '1 day')" +
            " GROUP BY DATE(criada_em) ORDER BY dia",
            dias);

        var list = rows.stream().map(row -> {
            var m = new LinkedHashMap<String, Object>();
            m.put("dia",        row.get("dia"));
            m.put("total",      toLong(row.get("total")));
            m.put("aberta",     toLong(row.get("aberta")));
            m.put("emAnalise",  toLong(row.get("em_analise")));
            m.put("aguardando", toLong(row.get("aguardando")));
            m.put("aprovada",   toLong(row.get("aprovada")));
            m.put("emExecucao", toLong(row.get("em_execucao")));
            m.put("finalizada", toLong(row.get("finalizada")));
            m.put("entregue",   toLong(row.get("entregue")));
            m.put("cancelada",  toLong(row.get("cancelada")));
            return (Map<String, Object>) m;
        }).toList();

        return ResponseEntity.ok(list);
    }

    // ── GET /api/dashboard/agenda ─────────────────────────────────────────────

    @GetMapping("/agenda")
    public ResponseEntity<List<Map<String, Object>>> agenda(
            @RequestParam(required = false) String mecanicoId,
            @RequestParam(required = false) String dataInicio,
            @RequestParam(required = false) String dataFim) {

        var ini = dataInicio != null ? LocalDate.parse(dataInicio) : LocalDate.now().withDayOfMonth(1);
        var fim = dataFim    != null ? LocalDate.parse(dataFim)    : ini.plusMonths(1).minusDays(1);

        List<Map<String, Object>> rows;
        String baseQuery =
            "SELECT os.id, os.status, os.previsao_entrega," +
            "  c.nome AS cliente_nome, m.marca || ' ' || m.modelo AS moto" +
            " FROM ordens_servico os" +
            " JOIN clientes c ON c.id = os.cliente_id" +
            " JOIN motos m ON m.id = os.moto_id";

        if (mecanicoId != null && !mecanicoId.isBlank()) {
            rows = jdbc.queryForList(baseQuery +
                " WHERE os.previsao_entrega BETWEEN ? AND ?" +
                "   AND os.mecanico_id = ?::uuid ORDER BY os.previsao_entrega",
                ini, fim, mecanicoId);
        } else {
            rows = jdbc.queryForList(baseQuery +
                " WHERE os.previsao_entrega BETWEEN ? AND ? ORDER BY os.previsao_entrega",
                ini, fim);
        }

        var list = rows.stream().map(row -> {
            var m = new LinkedHashMap<String, Object>();
            m.put("id",             row.get("id").toString());
            m.put("status",         row.get("status"));
            m.put("previsaoEntrega",row.get("previsao_entrega") != null
                    ? row.get("previsao_entrega").toString() : null);
            m.put("clienteNome",    row.get("cliente_nome"));
            m.put("moto",           row.get("moto"));
            return (Map<String, Object>) m;
        }).toList();

        return ResponseEntity.ok(list);
    }

    // ── GET /api/dashboard/relatorio/os ──────────────────────────────────────

    @GetMapping("/relatorio/os")
    public ResponseEntity<Map<String, Object>> relatorioOs(
            @RequestParam(required = false) String dataInicio,
            @RequestParam(required = false) String dataFim) {

        var ini = dataInicio != null ? LocalDate.parse(dataInicio) : LocalDate.now().withDayOfMonth(1);
        var fim = dataFim    != null ? LocalDate.parse(dataFim)    : LocalDate.now();

        var rows = jdbc.queryForList(
            "SELECT os.id, os.status, os.criada_em, os.previsao_entrega," +
            "  c.nome AS cliente_nome, m.marca || ' ' || m.modelo AS moto," +
            "  u.nome AS mecanico_nome," +
            "  COALESCE((SELECT SUM(valor_unitario * quantidade) FROM itens_servico WHERE os_id = os.id), 0)" +
            "  + COALESCE((SELECT SUM(valor_unitario * quantidade) FROM itens_peca WHERE os_id = os.id), 0) AS total" +
            " FROM ordens_servico os" +
            " JOIN clientes c ON c.id = os.cliente_id" +
            " JOIN motos m ON m.id = os.moto_id" +
            " LEFT JOIN usuarios u ON u.id = os.mecanico_id" +
            " WHERE DATE(os.criada_em) BETWEEN ? AND ?" +
            " ORDER BY os.criada_em DESC",
            ini, fim);

        var lista = rows.stream().map(row -> {
            var m = new LinkedHashMap<String, Object>();
            m.put("id",             row.get("id").toString());
            m.put("status",         row.get("status"));
            m.put("criadaEm",       row.get("criada_em") != null ? row.get("criada_em").toString() : null);
            m.put("previsaoEntrega",row.get("previsao_entrega") != null ? row.get("previsao_entrega").toString() : null);
            m.put("clienteNome",    row.get("cliente_nome"));
            m.put("moto",           row.get("moto"));
            m.put("mecanicoNome",   row.get("mecanico_nome"));
            m.put("total",          row.get("total"));
            return (Map<String, Object>) m;
        }).toList();

        var receita   = lista.stream().mapToDouble(r -> ((Number) r.get("total")).doubleValue()).sum();
        var entregues = lista.stream().filter(r -> "ENTREGUE".equals(r.get("status"))).count();

        var result = new LinkedHashMap<String, Object>();
        result.put("dataInicio",     ini.format(DateTimeFormatter.ISO_LOCAL_DATE));
        result.put("dataFim",        fim.format(DateTimeFormatter.ISO_LOCAL_DATE));
        result.put("totalOs",        lista.size());
        result.put("totalEntregues", entregues);
        result.put("receitaTotal",   receita);
        result.put("ordens",         lista);

        return ResponseEntity.ok(result);
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private long toLong(Object v) {
        return v instanceof Number n ? n.longValue() : 0L;
    }
}
