-- ================================================================
-- Cycle Motors ERP - Schema inicial
-- V1 - Criacao das tabelas base
-- ================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Usuarios (autenticacao unificada)
CREATE TABLE usuarios (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email       VARCHAR(150) NOT NULL UNIQUE,
    senha_hash  VARCHAR(255),
    google_id   VARCHAR(100),
    perfil      VARCHAR(30)  NOT NULL CHECK (perfil IN ('CLIENTE','ATENDENTE','MECANICO','GERENTE','ADMIN')),
    ativo       BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Clientes
CREATE TABLE clientes (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id  UUID NOT NULL REFERENCES usuarios(id),
    nome        VARCHAR(150) NOT NULL,
    cpf         VARCHAR(14)  NOT NULL UNIQUE,
    telefone    VARCHAR(30),
    email       VARCHAR(150)
);

-- Motos
CREATE TABLE motos (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id  UUID NOT NULL REFERENCES clientes(id),
    marca       VARCHAR(80) NOT NULL,
    modelo      VARCHAR(80) NOT NULL,
    ano         INTEGER,
    placa       VARCHAR(10),
    chassi      VARCHAR(40),
    cor         VARCHAR(40),
    km_atual    INTEGER,
    ativa       BOOLEAN NOT NULL DEFAULT TRUE
);

-- Ordens de Servico
CREATE TABLE ordens_servico (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id          UUID NOT NULL REFERENCES clientes(id),
    moto_id             UUID NOT NULL REFERENCES motos(id),
    mecanico_id         UUID REFERENCES usuarios(id),
    queixa_cliente      TEXT NOT NULL,
    diagnostico         TEXT,
    motivo_reprovacao   TEXT,
    status              VARCHAR(40) NOT NULL DEFAULT 'ABERTA',
    previsao_entrega    DATE,
    criada_em           TIMESTAMP NOT NULL DEFAULT NOW(),
    atualizada_em       TIMESTAMP NOT NULL DEFAULT NOW(),
    finalizada_em       TIMESTAMP,
    entregue_em         TIMESTAMP
);

-- Itens de Servico (dentro de uma OS)
CREATE TABLE itens_servico (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    os_id           UUID NOT NULL REFERENCES ordens_servico(id) ON DELETE CASCADE,
    descricao       VARCHAR(200) NOT NULL,
    valor_unitario  NUMERIC(10,2) NOT NULL,
    quantidade      INTEGER NOT NULL DEFAULT 1,
    CHECK (valor_unitario >= 0),
    CHECK (quantidade > 0)
);

-- Pecas (Estoque)
CREATE TABLE pecas (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo          VARCHAR(50)  NOT NULL UNIQUE,
    descricao       VARCHAR(200) NOT NULL,
    preco_custo     NUMERIC(10,2) NOT NULL,
    preco_venda     NUMERIC(10,2) NOT NULL,
    quantidade      INTEGER NOT NULL DEFAULT 0,
    estoque_minimo  INTEGER NOT NULL DEFAULT 2,
    ativa           BOOLEAN NOT NULL DEFAULT TRUE,
    CHECK (quantidade >= 0),
    CHECK (estoque_minimo >= 0)
);

-- Itens de Peca (dentro de uma OS)
CREATE TABLE itens_peca (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    os_id           UUID NOT NULL REFERENCES ordens_servico(id) ON DELETE CASCADE,
    peca_id         UUID NOT NULL REFERENCES pecas(id),
    descricao       VARCHAR(200) NOT NULL,
    valor_unitario  NUMERIC(10,2) NOT NULL,
    quantidade      INTEGER NOT NULL DEFAULT 1,
    CHECK (valor_unitario >= 0),
    CHECK (quantidade > 0)
);

-- Lancamentos Financeiros
CREATE TABLE lancamentos (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    os_id           UUID REFERENCES ordens_servico(id),
    tipo            VARCHAR(20) NOT NULL CHECK (tipo IN ('RECEITA','DESPESA')),
    descricao       VARCHAR(200) NOT NULL,
    valor           NUMERIC(12,2) NOT NULL,
    forma_pagamento VARCHAR(30) CHECK (forma_pagamento IN ('DINHEIRO','PIX','CARTAO_DEBITO','CARTAO_CREDITO','BOLETO')),
    data_lancamento DATE NOT NULL,
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indices
CREATE INDEX idx_motos_cliente_id        ON motos(cliente_id);
CREATE INDEX idx_os_cliente_id           ON ordens_servico(cliente_id);
CREATE INDEX idx_os_moto_id              ON ordens_servico(moto_id);
CREATE INDEX idx_os_status               ON ordens_servico(status);
CREATE INDEX idx_itens_servico_os_id     ON itens_servico(os_id);
CREATE INDEX idx_itens_peca_os_id        ON itens_peca(os_id);
CREATE INDEX idx_lancamentos_data        ON lancamentos(data_lancamento);
