-- Refatora tabela pecas: campos alinhados com o portal admin
ALTER TABLE pecas
    ADD COLUMN IF NOT EXISTS nome          VARCHAR(200),
    ADD COLUMN IF NOT EXISTS categoria     VARCHAR(100),
    ADD COLUMN IF NOT EXISTS unidade       VARCHAR(10) NOT NULL DEFAULT 'UN',
    ADD COLUMN IF NOT EXISTS valor_unitario NUMERIC(10,2),
    ADD COLUMN IF NOT EXISTS estoque_atual  INTEGER NOT NULL DEFAULT 0;

-- Migra dados existentes (se houver)
UPDATE pecas SET nome = descricao, valor_unitario = preco_venda, estoque_atual = quantidade
WHERE nome IS NULL;

-- Torna nome e valor_unitario obrigatórios
ALTER TABLE pecas ALTER COLUMN nome SET NOT NULL;
ALTER TABLE pecas ALTER COLUMN valor_unitario SET NOT NULL;

-- codigo agora é opcional (nullable)
ALTER TABLE pecas ALTER COLUMN codigo DROP NOT NULL;

-- Remove colunas antigas
ALTER TABLE pecas
    DROP COLUMN IF EXISTS descricao,
    DROP COLUMN IF EXISTS preco_custo,
    DROP COLUMN IF EXISTS preco_venda,
    DROP COLUMN IF EXISTS quantidade;
