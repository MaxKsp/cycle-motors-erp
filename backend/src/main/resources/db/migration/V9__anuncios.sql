CREATE TABLE IF NOT EXISTS anuncios (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    titulo          VARCHAR(200) NOT NULL,
    descricao       TEXT,
    marca           VARCHAR(100) NOT NULL,
    modelo          VARCHAR(100) NOT NULL,
    ano_fabricacao  INT NOT NULL,
    ano_modelo      INT,
    preco           NUMERIC(12,2) NOT NULL,
    km              INT,
    cor             VARCHAR(60),
    foto_url        TEXT,
    ativo           BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em       TIMESTAMP NOT NULL DEFAULT NOW()
);
