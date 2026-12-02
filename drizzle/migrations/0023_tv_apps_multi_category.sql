-- Um app pode servir a vários aparelhos (Samsung, LG, Fire Stick...) sem duplicar cadastro.
ALTER TABLE public.tv_apps ADD COLUMN IF NOT EXISTS categories text[] NOT NULL DEFAULT '{}';

-- Preenche a nova coluna a partir da categoria antiga. A coluna "category" continua existindo
-- e guarda a primeira categoria (categories[1]) por compatibilidade.
UPDATE public.tv_apps SET categories = ARRAY[category] WHERE categories = '{}' OR categories IS NULL;

CREATE INDEX IF NOT EXISTS tv_apps_categories_gin_idx ON public.tv_apps USING GIN (categories);
