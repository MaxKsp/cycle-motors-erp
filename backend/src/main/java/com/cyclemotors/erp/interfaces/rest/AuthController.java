package com.cyclemotors.erp.interfaces.rest;

import com.cyclemotors.erp.config.JwtService;
import com.cyclemotors.erp.domain.cliente.Cliente;
import com.cyclemotors.erp.domain.cliente.ClienteRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final ClienteRepository     clienteRepository;
    private final JwtService            jwtService;
    private final JdbcTemplate          jdbc;
    private final BCryptPasswordEncoder bcrypt = new BCryptPasswordEncoder();

    private static final int  LIMITE_TENTATIVAS = 5;
    private static final long JANELA_MS         = 60_000L;
    private static final Map<String, long[]> RATE_MAP = new ConcurrentHashMap<>();

    public AuthController(ClienteRepository clienteRepository,
                          JwtService jwtService,
                          JdbcTemplate jdbc) {
        this.clienteRepository = clienteRepository;
        this.jwtService        = jwtService;
        this.jdbc              = jdbc;
    }

    // ── Login ──────────────────────────────────────────────────────────────────

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @RequestBody Map<String, String> body,
            HttpServletRequest request) {

        var ip = obterIp(request);
        if (rateLimitExcedido(ip))
            return ResponseEntity.status(429)
                    .body(Map.of("mensagem", "Muitas tentativas. Tente novamente em 1 minuto."));

        var email = body.get("email");
        var senha = body.get("senha");
        if (email == null || senha == null || email.isBlank() || senha.isBlank())
            return ResponseEntity.badRequest().body(Map.of("mensagem", "Email e senha sao obrigatorios"));

        var usuarios = jdbc.queryForList(
                "SELECT id, senha_hash, perfil FROM usuarios WHERE email = ? AND ativo = true", email);

        if (usuarios.isEmpty()) { incrementarTentativa(ip); return ResponseEntity.status(401).body(Map.of("mensagem", "Credenciais invalidas")); }

        var usuario   = usuarios.get(0);
        var senhaHash = (String) usuario.get("senha_hash");
        var perfil    = (String) usuario.get("perfil");

        if (senhaHash == null || !bcrypt.matches(senha, senhaHash)) {
            incrementarTentativa(ip);
            return ResponseEntity.status(401).body(Map.of("mensagem", "Credenciais invalidas"));
        }

        resetarTentativas(ip);
        var usuarioId = (UUID) usuario.get("id");

        if ("CLIENTE".equals(perfil)) {
            var cliente = clienteRepository.findByUsuarioId(usuarioId).orElse(null);
            if (cliente == null) return ResponseEntity.status(401).body(Map.of("mensagem", "Cliente nao encontrado"));
            var access  = jwtService.gerarToken(cliente.getId(), email, cliente.getNome());
            var refresh = salvarRefreshToken(usuarioId, email);
            return ResponseEntity.ok(montarRespostaCliente(access, refresh, cliente, email, perfil));
        } else {
            var nome    = buscarNomeMecanico(usuarioId);
            var access  = jwtService.gerarToken(usuarioId, email, nome);
            var refresh = salvarRefreshToken(usuarioId, email);
            return ResponseEntity.ok(montarRespostaStaff(access, refresh, usuarioId, email, nome, perfil));
        }
    }

    // ── Register ───────────────────────────────────────────────────────────────

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, Object> body) {
        var email = (String) body.get("email");
        var senha = (String) body.get("senha");
        var nome  = (String) body.get("nome");
        var cpf   = (String) body.get("cpf");
        var tel   = (String) body.getOrDefault("telefone", "");

        if (email == null || senha == null || nome == null || cpf == null
                || email.isBlank() || senha.isBlank() || nome.isBlank() || cpf.isBlank())
            return ResponseEntity.badRequest().body(Map.of("mensagem", "email, senha, nome e cpf sao obrigatorios"));

        if (senha.length() < 6)
            return ResponseEntity.badRequest().body(Map.of("mensagem", "Senha deve ter no minimo 6 caracteres"));

        var count = jdbc.queryForObject("SELECT COUNT(*) FROM usuarios WHERE email = ?", Long.class, email);
        if (count != null && count > 0) return ResponseEntity.status(409).body(Map.of("mensagem", "Email ja cadastrado"));

        var cpfLimpo = cpf.replaceAll("[^0-9]", "");
        var cpfCount = jdbc.queryForObject("SELECT COUNT(*) FROM clientes WHERE cpf = ?", Long.class, cpfLimpo);
        if (cpfCount != null && cpfCount > 0) return ResponseEntity.status(409).body(Map.of("mensagem", "CPF ja cadastrado"));

        var senhaHash = bcrypt.encode(senha);
        var usuarioId = UUID.randomUUID();
        var clienteId = UUID.randomUUID();

        jdbc.update("INSERT INTO usuarios (id, email, senha_hash, perfil, ativo, criado_em) VALUES (?,?,?,'CLIENTE',true,NOW())",
                usuarioId, email, senhaHash);

        var cliente = new Cliente(clienteId, usuarioId, nome, cpfLimpo, tel, email);
        clienteRepository.save(cliente);

        var access  = jwtService.gerarToken(clienteId, email, nome);
        var refresh = salvarRefreshToken(usuarioId, email);
        return ResponseEntity.status(201).body(montarRespostaCliente(access, refresh, cliente, email, "CLIENTE"));
    }

    // ── Refresh token ──────────────────────────────────────────────────────────

    @PostMapping("/refresh")
    public ResponseEntity<Map<String, Object>> refresh(@RequestBody Map<String, String> body) {
        var refreshToken = body.get("refreshToken");
        if (refreshToken == null || refreshToken.isBlank())
            return ResponseEntity.badRequest().body(Map.of("mensagem", "refreshToken e obrigatorio"));

        if (!jwtService.tokenValido(refreshToken) || !jwtService.isRefreshToken(refreshToken))
            return ResponseEntity.status(401).body(Map.of("mensagem", "Refresh token invalido ou expirado"));

        var rows = jdbc.queryForList(
                "SELECT rt.usuario_id, rt.revogado, u.perfil, u.email FROM refresh_tokens rt " +
                "JOIN usuarios u ON u.id = rt.usuario_id " +
                "WHERE rt.token = ? AND rt.expira_em > NOW()", refreshToken);

        if (rows.isEmpty()) return ResponseEntity.status(401).body(Map.of("mensagem", "Refresh token nao encontrado ou expirado"));

        var row       = rows.get(0);
        var revogado  = Boolean.TRUE.equals(row.get("revogado"));
        if (revogado) return ResponseEntity.status(401).body(Map.of("mensagem", "Refresh token revogado"));

        var usuarioId = (UUID) row.get("usuario_id");
        var perfil    = (String) row.get("perfil");
        var email     = (String) row.get("email");

        String newAccess;
        Map<String, Object> resp;
        if ("CLIENTE".equals(perfil)) {
            var cliente = clienteRepository.findByUsuarioId(usuarioId).orElse(null);
            if (cliente == null) return ResponseEntity.status(401).body(Map.of("mensagem", "Cliente nao encontrado"));
            newAccess = jwtService.gerarToken(cliente.getId(), email, cliente.getNome());
            resp = new LinkedHashMap<>();
            resp.put("token",     newAccess);
            resp.put("clienteId", cliente.getId().toString());
            resp.put("nome",      cliente.getNome());
            resp.put("email",     email);
            resp.put("perfil",    perfil);
        } else {
            var nome  = buscarNomeMecanico(usuarioId);
            newAccess = jwtService.gerarToken(usuarioId, email, nome);
            resp = new LinkedHashMap<>();
            resp.put("token",      newAccess);
            resp.put("mecanicoId", usuarioId.toString());
            resp.put("nome",       nome);
            resp.put("email",      email);
            resp.put("perfil",     perfil);
        }
        return ResponseEntity.ok(resp);
    }

    // ── Logout ─────────────────────────────────────────────────────────────────

    @PostMapping("/logout")
    public ResponseEntity<Map<String, Object>> logout(@RequestBody(required = false) Map<String, String> body) {
        if (body != null && body.containsKey("refreshToken")) {
            var rt = body.get("refreshToken");
            if (rt != null && !rt.isBlank())
                jdbc.update("UPDATE refresh_tokens SET revogado = TRUE WHERE token = ?", rt);
        }
        return ResponseEntity.ok(Map.of("mensagem", "Logout realizado com sucesso"));
    }

    // ── Dev logins ─────────────────────────────────────────────────────────────

    @PostMapping("/dev-login")
    public ResponseEntity<Map<String, Object>> devLogin() {
        final var emailDev = "dev@cyclemotors.com";
        final var cpfDev   = "00000000000";
        var usuarioId = buscarOuCriarUsuarioDev(emailDev, "CLIENTE");
        var cliente = clienteRepository.findByCpf(cpfDev).orElseGet(() ->
                clienteRepository.save(new Cliente(UUID.randomUUID(), usuarioId, "Usuario Dev", cpfDev, "(11) 99999-9999", emailDev)));
        var access  = jwtService.gerarToken(cliente.getId(), emailDev, cliente.getNome());
        var refresh = salvarRefreshToken(usuarioId, emailDev);
        return ResponseEntity.ok(montarRespostaCliente(access, refresh, cliente, emailDev, "CLIENTE"));
    }

    @PostMapping("/dev-mecanico")
    public ResponseEntity<Map<String, Object>> devMecanico() {
        final var email = "mecanico@cyclemotors.com";
        var mecanicoId  = buscarOuCriarUsuarioDev(email, "MECANICO");
        buscarOuCriarMecanicoDev(mecanicoId, "Mecanico Dev");
        var access  = jwtService.gerarToken(mecanicoId, email, "Mecanico Dev");
        var refresh = salvarRefreshToken(mecanicoId, email);
        return ResponseEntity.ok(montarRespostaStaff(access, refresh, mecanicoId, email, "Mecanico Dev", "MECANICO"));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me(@RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) return ResponseEntity.status(401).build();
        var token = authHeader.substring(7);
        if (!jwtService.tokenValido(token)) return ResponseEntity.status(401).build();
        var claims = jwtService.validarToken(token);
        return ResponseEntity.ok(Map.of(
                "clienteId", claims.getSubject(),
                "nome",      claims.get("nome",  String.class),
                "email",     claims.get("email", String.class)));
    }

    // ── Helpers ────────────────────────────────────────────────────────────────

    private String salvarRefreshToken(UUID usuarioId, String email) {
        var token    = jwtService.gerarRefreshToken(usuarioId, email);
        var expiraEm = java.time.LocalDateTime.now().plusSeconds(jwtService.getRefreshExpirationMs() / 1000);
        jdbc.update("INSERT INTO refresh_tokens (usuario_id, token, expira_em) VALUES (?,?,?) " +
                    "ON CONFLICT (token) DO NOTHING",
                usuarioId, token, expiraEm);
        return token;
    }

    private Map<String, Object> montarRespostaCliente(String access, String refresh, Cliente c, String email, String perfil) {
        var resp = new LinkedHashMap<String, Object>();
        resp.put("token",        access);
        resp.put("refreshToken", refresh);
        resp.put("clienteId",    c.getId().toString());
        resp.put("nome",         c.getNome());
        resp.put("email",        email);
        resp.put("perfil",       perfil);
        return resp;
    }

    private Map<String, Object> montarRespostaStaff(String access, String refresh, UUID id, String email, String nome, String perfil) {
        var resp = new LinkedHashMap<String, Object>();
        resp.put("token",        access);
        resp.put("refreshToken", refresh);
        resp.put("mecanicoId",   id.toString());
        resp.put("nome",         nome);
        resp.put("email",        email);
        resp.put("perfil",       perfil);
        return resp;
    }

    private boolean rateLimitExcedido(String ip) {
        var agora = Instant.now().toEpochMilli();
        var dados = RATE_MAP.get(ip);
        if (dados == null) return false;
        if (agora - dados[1] > JANELA_MS) { RATE_MAP.remove(ip); return false; }
        return dados[0] >= LIMITE_TENTATIVAS;
    }

    private void incrementarTentativa(String ip) {
        var agora = Instant.now().toEpochMilli();
        RATE_MAP.compute(ip, (k, v) -> {
            if (v == null || agora - v[1] > JANELA_MS) return new long[]{1, agora};
            v[0]++;
            return v;
        });
    }

    private void resetarTentativas(String ip) { RATE_MAP.remove(ip); }

    private String obterIp(HttpServletRequest req) {
        var fwd = req.getHeader("X-Forwarded-For");
        return (fwd != null && !fwd.isBlank()) ? fwd.split(",")[0].trim() : req.getRemoteAddr();
    }

    private UUID buscarOuCriarUsuarioDev(String email, String perfil) {
        var ids = jdbc.query("SELECT id FROM usuarios WHERE email = ?",
                (rs, row) -> (UUID) rs.getObject("id"), email);
        if (!ids.isEmpty()) return ids.get(0);
        var id = UUID.randomUUID();
        jdbc.update("INSERT INTO usuarios (id, email, perfil, ativo, criado_em) VALUES (?,?,?,true,NOW())", id, email, perfil);
        return id;
    }

    private void buscarOuCriarMecanicoDev(UUID usuarioId, String nome) {
        var count = jdbc.queryForObject("SELECT COUNT(*) FROM mecanicos WHERE usuario_id = ?", Long.class, usuarioId);
        if (count != null && count == 0)
            jdbc.update("INSERT INTO mecanicos (id, usuario_id, nome, ativo, criado_em) VALUES (?,?,?,true,NOW())",
                    UUID.randomUUID(), usuarioId, nome);
    }

    private String buscarNomeMecanico(UUID usuarioId) {
        var nomes = jdbc.queryForList("SELECT nome FROM mecanicos WHERE usuario_id = ?", String.class, usuarioId);
        return nomes.isEmpty() ? "Funcionario" : nomes.get(0);
    }
}
