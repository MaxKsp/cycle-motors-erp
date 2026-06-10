CREATE TABLE IF NOT EXISTS fornecedores (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome          VARCHAR(150) NOT NULL,
    cnpj          VARCHAR(18),
    telefone      VARCHAR(20),
    email         VARCHAR(100),
    contato       VARCHAR(100),
    observacoes   TEXT,
    ativo         BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em     TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pedidos_compra (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fornecedor_id  UUID NOT NULL REFERENCES fornecedores(id) ON DELETE CASCADE,
    numero         VARCHAR(30),
    status         VARCHAR(30) NOT NULL DEFAULT 'RASCUNHO',
    observacoes    TEXT,
    valor_total    NUMERIC(12,2) NOT NULL DEFAULT 0,
    criado_em      TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizado_em  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS itens_pedido_compra (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pedido_id       UUID NOT NULL REFERENCES pedidos_compra(id) ON DELETE CASCADE,
    descricao       VARCHAR(200) NOT NULL,
    quantidade      INTEGER NOT NULL DEFAULT 1,
    unidade         VARCHAR(20) DEFAULT 'un',
    valor_unitario  NUMERIC(12,2) NOT NULL DEFAULT 0,
    valor_total     NUMERIC(12,2) GENERATED ALWAYS AS (quantidade * valor_unitario) STORED
);

CREATE INDEX IF NOT EXISTS idx_pedidos_fornecedor ON pedidos_compra(fornecedor_id);
CREATE INDEX IF NOT EXISTS idx_itens_pedido       ON itens_pedido_compra(pedido_id);
