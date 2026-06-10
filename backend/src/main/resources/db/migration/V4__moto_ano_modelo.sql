-- Adiciona campo ano_modelo para diferenciar ano de fabricação do ano/modelo
ALTER TABLE motos ADD COLUMN IF NOT EXISTS ano_modelo INTEGER;

-- Copia o valor atual de ano para ano_modelo como ponto de partida
UPDATE motos SET ano_modelo = ano WHERE ano_modelo IS NULL AND ano IS NOT NULL;
