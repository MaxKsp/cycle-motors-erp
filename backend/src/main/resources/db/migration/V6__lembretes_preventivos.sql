CREATE TABLE IF NOT EXISTS lembretes_preventivos (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    moto_id         UUID NOT NULL REFERENCES motos(id) ON DELETE CASCADE,
    tipo_servico    VARCHAR(100) NOT NULL,
    descricao       TEXT,
    intervalo_km    INTEGER,
    intervalo_dias  INTEGER,
    ultimo_km       INTEGER,
    ultima_data     DATE,
    proximo_km      INTEGER,
    proxima_data    DATE,
    notificado      BOOLEAN NOT NULL DEFAULT FALSE,
    ativo           BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lembretes_moto_id ON lembretes_preventivos(moto_id);
CREATE INDEX IF NOT EXISTS idx_lembretes_proxima_data ON lembretes_preventivos(proxima_data) WHERE ativo = TRUE;
