package com.cyclemotors.erp.config;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {

    private final SecretKey key;
    private final long      expirationMs;
    private final long      refreshExpirationMs;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms}") long expirationMs,
            @Value("${app.jwt.refresh-expiration-ms:2592000000}") long refreshExpirationMs) {
        this.key                 = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs        = expirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    /** Gera access token (curto) */
    public String gerarToken(UUID subjectId, String email, String nome) {
        return Jwts.builder()
                .subject(subjectId.toString())
                .claim("email", email)
                .claim("nome",  nome)
                .claim("tipo",  "access")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expirationMs))
                .signWith(key)
                .compact();
    }

    /** Gera refresh token (longo) */
    public String gerarRefreshToken(UUID subjectId, String email) {
        return Jwts.builder()
                .subject(subjectId.toString())
                .claim("email", email)
                .claim("tipo",  "refresh")
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + refreshExpirationMs))
                .signWith(key)
                .compact();
    }

    public Claims validarToken(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public UUID extrairSubjectId(String token) {
        return UUID.fromString(validarToken(token).getSubject());
    }

    /** @deprecated use extrairSubjectId */
    @Deprecated
    public UUID extrairClienteId(String token) { return extrairSubjectId(token); }

    public boolean tokenValido(String token) {
        try { validarToken(token); return true; }
        catch (JwtException | IllegalArgumentException e) { return false; }
    }

    public boolean isRefreshToken(String token) {
        try {
            return "refresh".equals(validarToken(token).get("tipo", String.class));
        } catch (Exception e) { return false; }
    }

    public long getRefreshExpirationMs() { return refreshExpirationMs; }
}
