-- Mecânicos
CREATE TABLE IF NOT EXISTS mecanicos (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id  UUID NOT NULL REFERENCES usuarios(id),
    nome        VARCHAR(150) NOT NULL,
    especialidade VARCHAR(100),
    ativo       BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Histórico de mudança de status de OS
CREATE TABLE IF NOT EXISTS historico_os (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    os_id       UUID NOT NULL REFERENCES ordens_servico(id) ON DELETE CASCADE,
    status_anterior VARCHAR(40),
    status_novo VARCHAR(40) NOT NULL,
    observacao  TEXT,
    usuario_id  UUID REFERENCES usuarios(id),
    criado_em   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_historico_os_os_id ON historico_os(os_id);
