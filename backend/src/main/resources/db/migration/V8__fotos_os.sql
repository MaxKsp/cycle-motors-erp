CREATE TABLE IF NOT EXISTS fotos_os (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    os_id       UUID NOT NULL REFERENCES ordens_servico(id) ON DELETE CASCADE,
    nome_arquivo VARCHAR(255) NOT NULL,
    tipo_mime   VARCHAR(100) NOT NULL DEFAULT 'image/jpeg',
    tamanho     BIGINT,
    dados       BYTEA NOT NULL,
    descricao   VARCHAR(255),
    criado_em   TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_fotos_os_id ON fotos_os(os_id);
