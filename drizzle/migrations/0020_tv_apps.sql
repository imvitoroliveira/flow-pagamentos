-- Biblioteca de apps por marca de TV (/admin/apps): tutoriais prontos para copiar e enviar no WhatsApp.
CREATE TABLE IF NOT EXISTS public.tv_apps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL, -- 'samsung', 'lg', 'android_tv', 'fire_stick', 'tv_box', 'roku', 'mobile', 'pc'
  name text NOT NULL,
  is_recommended boolean NOT NULL DEFAULT true, -- true = Principal Recomendado, false = Alternativo
  downloader_code text, -- Ex: '785234' (para Fire Stick / TV Box)
  store_url text, -- Link para loja ou APK direto
  tutorial_steps text NOT NULL, -- Passo a passo (uma linha por passo)
  whatsapp_template text, -- Modelo customizado para WhatsApp (se nulo, usa gerador padrão)
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS tv_apps_category_idx ON public.tv_apps (category, sort_order);

REVOKE ALL ON public.tv_apps FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tv_apps TO authenticated;
GRANT ALL ON public.tv_apps TO service_role;

ALTER TABLE public.tv_apps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins gerenciam tv_apps" ON public.tv_apps;
CREATE POLICY "Admins gerenciam tv_apps" ON public.tv_apps
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Seed inicial (só se a tabela estiver vazia, para não duplicar em reaplicações).
-- Os códigos do Downloader ficam em branco: cadastre os seus em /admin/apps.
INSERT INTO public.tv_apps (category, name, is_recommended, downloader_code, store_url, tutorial_steps, sort_order)
SELECT * FROM (VALUES
  ('samsung', 'IBO Player Pro', true, NULL, NULL, 'Abra a loja de aplicativos da sua Samsung
Pesquise por *IBO Player Pro* e instale
Abra o app e me envie o Device ID e o Device Key que aparecem na tela!', 10),
  ('samsung', 'SmartOne IPTV', false, NULL, NULL, 'Abra a loja de aplicativos da sua Samsung
Pesquise por *SmartOne IPTV* e instale
Abra o app e me envie o código/ID que aparece na tela!', 20),
  ('lg', 'BOB Player', true, NULL, NULL, 'Abra a *LG Content Store* na sua TV
Pesquise por *BOB Player* e instale
Abra o app e me envie o ID/código que aparece na tela!', 10),
  ('lg', 'IPTV Smarters Pro', false, NULL, NULL, 'Abra a *LG Content Store* na sua TV
Pesquise por *IPTV Smarters Pro* e instale
Abra o app e me avise para eu te passar os dados de acesso', 20),
  ('android_tv', 'Downloader', true, NULL, NULL, 'Na Play Store da sua TV, pesquise por *Downloader* e instale
Nas configurações da TV, permita a instalação de apps de fontes desconhecidas para o Downloader
Abra o Downloader, digite o código que vou te enviar e confirme
Instale o aplicativo e me chame para eu te passar os dados de acesso', 10),
  ('android_tv', 'XCIPTV', false, NULL, NULL, 'Na Play Store da sua TV, pesquise por *XCIPTV* e instale
Abra o app e me avise para eu te passar os dados de acesso', 20),
  ('fire_stick', 'Downloader', true, NULL, NULL, 'Na tela inicial, pesquise por *Downloader* e instale
Vá em Configurações > Minha Fire TV > Opções do desenvolvedor e ative *Instalar apps desconhecidos* para o Downloader
Abra o Downloader, digite o código numérico que vou te enviar e confirme
Instale o aplicativo e me chame para eu te passar os dados de acesso', 10),
  ('tv_box', 'Downloader / Chrome + APK', true, NULL, NULL, 'Na loja do seu TV Box, instale o *Downloader* (ou abra o navegador Chrome)
Permita a instalação de apps de fontes desconhecidas
Digite o código (ou o link do APK) que vou te enviar e confirme
Instale o aplicativo e me chame para eu te passar os dados de acesso', 10),
  ('roku', 'Apps compatíveis ou espelhamento', true, NULL, NULL, 'Na *Roku Channel Store*, procure por um aplicativo compatível que vou te indicar
Se não encontrar, use o espelhamento de tela do celular para a Roku
Me chame para eu te orientar no melhor caminho para o seu modelo', 10),
  ('mobile', 'IPTV Smarters Pro (Android e iOS)', true, NULL, NULL, 'Abra a *Play Store* (Android) ou a *App Store* (iPhone)
Pesquise por *IPTV Smarters Pro* e instale
Abra o app e me avise para eu te passar os dados de acesso', 10),
  ('pc', 'Web Player / IPTV Smarters Windows', true, NULL, NULL, 'No computador, instale o *IPTV Smarters* para Windows (ou use o Web Player pelo navegador)
Abra o app ou a página e me avise para eu te passar os dados de acesso', 10)
) AS v(category, name, is_recommended, downloader_code, store_url, tutorial_steps, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.tv_apps);
