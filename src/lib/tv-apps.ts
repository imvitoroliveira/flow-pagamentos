// Biblioteca de apps por marca de TV (puro): categorias, dados padrão, filtros e mensagem pronta para o WhatsApp.

export type AppCategory = "samsung" | "lg" | "android_tv" | "fire_stick" | "tv_box" | "roku" | "mobile" | "pc";

export const APP_CATEGORIES: AppCategory[] = ["samsung", "lg", "android_tv", "fire_stick", "tv_box", "roku", "mobile", "pc"];

/** label = rótulo curto (filtro/selo); title = como aparece na mensagem ao cliente. */
export const CATEGORY_INFO: Record<AppCategory, { label: string; title: string; emoji: string }> = {
  samsung: { label: "Samsung (Tizen)", title: "Samsung Smart TV", emoji: "📺" },
  lg: { label: "LG (webOS)", title: "LG Smart TV", emoji: "📺" },
  android_tv: { label: "Android TV / TCL / Philips", title: "Android TV", emoji: "📺" },
  fire_stick: { label: "Fire TV Stick", title: "Fire TV Stick", emoji: "🔥" },
  tv_box: { label: "TV Box", title: "TV Box", emoji: "📦" },
  roku: { label: "Roku", title: "Roku", emoji: "📺" },
  mobile: { label: "Celular (Android e iOS)", title: "Celular", emoji: "📱" },
  pc: { label: "Computador", title: "Computador", emoji: "💻" },
};

export type TvApp = {
  id: string;
  /** Todos os aparelhos em que o app serve (ao menos um). */
  categories: AppCategory[];
  /** Alias da primeira categoria (compatibilidade). */
  category?: AppCategory;
  name: string;
  is_recommended: boolean;
  is_paid: boolean;
  downloader_code: string | null;
  store_url: string | null;
  tutorial_steps: string;
  whatsapp_template: string | null;
  sort_order: number;
  is_active: boolean;
  image_path: string | null;
  image_url?: string | null;
};

export const isAppCategory = (v: unknown): v is AppCategory => typeof v === "string" && (APP_CATEGORIES as string[]).includes(v);

type Seed = Omit<TvApp, "categories" | "category" | "id" | "whatsapp_template" | "is_active" | "store_url" | "downloader_code" | "image_path" | "is_paid"> & { category: AppCategory; downloader_code?: string; store_url?: string };

/** Apps padrão: mesmos dados do seed da migração 0020 (usados também quando o banco ainda está vazio). */
export const DEFAULT_APPS: Seed[] = [
  { category: "samsung", name: "IBO Player Pro", is_recommended: true, sort_order: 10, tutorial_steps: "Abra a loja de aplicativos da sua Samsung\nPesquise por *IBO Player Pro* e instale\nAbra o app e me envie o Device ID e o Device Key que aparecem na tela!" },
  { category: "samsung", name: "SmartOne IPTV", is_recommended: false, sort_order: 20, tutorial_steps: "Abra a loja de aplicativos da sua Samsung\nPesquise por *SmartOne IPTV* e instale\nAbra o app e me envie o código/ID que aparece na tela!" },
  { category: "lg", name: "BOB Player", is_recommended: true, sort_order: 10, tutorial_steps: "Abra a *LG Content Store* na sua TV\nPesquise por *BOB Player* e instale\nAbra o app e me envie o ID/código que aparece na tela!" },
  { category: "lg", name: "IPTV Smarters Pro", is_recommended: false, sort_order: 20, tutorial_steps: "Abra a *LG Content Store* na sua TV\nPesquise por *IPTV Smarters Pro* e instale\nAbra o app e me avise para eu te passar os dados de acesso" },
  { category: "android_tv", name: "Downloader", is_recommended: true, sort_order: 10, tutorial_steps: "Na Play Store da sua TV, pesquise por *Downloader* e instale\nNas configurações da TV, permita a instalação de apps de fontes desconhecidas para o Downloader\nAbra o Downloader, digite o código que vou te enviar e confirme\nInstale o aplicativo e me chame para eu te passar os dados de acesso" },
  { category: "android_tv", name: "XCIPTV", is_recommended: false, sort_order: 20, tutorial_steps: "Na Play Store da sua TV, pesquise por *XCIPTV* e instale\nAbra o app e me avise para eu te passar os dados de acesso" },
  { category: "fire_stick", name: "Downloader", is_recommended: true, sort_order: 10, tutorial_steps: "Na tela inicial, pesquise por *Downloader* e instale\nVá em Configurações > Minha Fire TV > Opções do desenvolvedor e ative *Instalar apps desconhecidos* para o Downloader\nAbra o Downloader, digite o código numérico que vou te enviar e confirme\nInstale o aplicativo e me chame para eu te passar os dados de acesso" },
  { category: "tv_box", name: "Downloader / Chrome + APK", is_recommended: true, sort_order: 10, tutorial_steps: "Na loja do seu TV Box, instale o *Downloader* (ou abra o navegador Chrome)\nPermita a instalação de apps de fontes desconhecidas\nDigite o código (ou o link do APK) que vou te enviar e confirme\nInstale o aplicativo e me chame para eu te passar os dados de acesso" },
  { category: "roku", name: "Apps compatíveis ou espelhamento", is_recommended: true, sort_order: 10, tutorial_steps: "Na *Roku Channel Store*, procure por um aplicativo compatível que vou te indicar\nSe não encontrar, use o espelhamento de tela do celular para a Roku\nMe chame para eu te orientar no melhor caminho para o seu modelo" },
  { category: "mobile", name: "IPTV Smarters Pro (Android e iOS)", is_recommended: true, sort_order: 10, tutorial_steps: "Abra a *Play Store* (Android) ou a *App Store* (iPhone)\nPesquise por *IPTV Smarters Pro* e instale\nAbra o app e me avise para eu te passar os dados de acesso" },
  { category: "pc", name: "Web Player / IPTV Smarters Windows", is_recommended: true, sort_order: 10, tutorial_steps: "No computador, instale o *IPTV Smarters* para Windows (ou use o Web Player pelo navegador)\nAbra o app ou a página e me avise para eu te passar os dados de acesso" },
];

export const FALLBACK_APPS: TvApp[] = DEFAULT_APPS.map((a, i) => ({
  ...a, categories: [a.category], id: `local-${i}`, downloader_code: a.downloader_code ?? null, store_url: a.store_url ?? null, whatsapp_template: null, is_active: true, image_path: null, is_paid: false,
}));

type WithCats = { categories?: AppCategory[] | null | undefined; category?: AppCategory | null | undefined };

/** Categorias do app: usa `categories` e cai no `category` antigo (linhas anteriores à migração 0023). */
export function appCategories(a: WithCats): AppCategory[] {
  const list = (a.categories ?? []).filter(isAppCategory);
  if (list.length) return [...new Set(list)];
  return a.category && isAppCategory(a.category) ? [a.category] : [];
}

export const isLocalApp = (a: Pick<TvApp, "id">) => a.id.startsWith("local-");

/** Recomendados primeiro, depois sort_order e nome. */
export function sortApps<T extends Pick<TvApp, "is_recommended" | "sort_order" | "name">>(apps: T[]): T[] {
  return [...apps].sort((a, b) => Number(b.is_recommended) - Number(a.is_recommended) || a.sort_order - b.sort_order || a.name.localeCompare(b.name, "pt-BR"));
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Filtro por categoria (o app aparece em todas as suas categorias) e busca em nome, rótulos das categorias, tutorial e código. */
export function filterApps(apps: TvApp[], category: AppCategory | "all", search: string): TvApp[] {
  const q = norm(search.trim());
  return sortApps(apps.filter((a) => {
    const cats = appCategories(a);
    if (category !== "all" && !cats.includes(category)) return false;
    return !q || norm(`${a.name} ${cats.map((c) => CATEGORY_INFO[c].label).join(" ")} ${a.tutorial_steps} ${a.downloader_code ?? ""}`).includes(q);
  }));
}

/** Cada app conta em todas as categorias em que está habilitado (e uma vez no total). */
export function countByCategory(apps: WithCats[]): Record<AppCategory | "all", number> {
  const out = { all: apps.length } as Record<AppCategory | "all", number>;
  for (const c of APP_CATEGORIES) out[c] = 0;
  for (const a of apps) for (const c of appCategories(a)) out[c] += 1;
  return out;
}

/** Linhas do tutorial sem numeração/marcadores originais. */
export function tutorialLines(steps: string): string[] {
  return steps.split(/\r?\n/).map((l) => l.trim().replace(/^(?:\d+\s*[.)\-:]|[-•*]\s)\s*/, "").trim()).filter(Boolean);
}

export type TestCreds = { usuario: string; senha: string; servidor: string };

type MsgApp = WithCats & Pick<TvApp, "name" | "is_recommended" | "tutorial_steps" | "downloader_code"> & Partial<Pick<TvApp, "store_url" | "whatsapp_template">>;

/** targetCategory: aparelho que está sendo orientado (cabeçalho). Sem ele, usa a primeira categoria do app. */
export function formatAppTutorialMessage(app: MsgApp, creds?: TestCreds | null, targetCategory?: AppCategory): string {
  const cats = appCategories(app);
  const cat = targetCategory && isAppCategory(targetCategory) ? targetCategory : cats[0];
  const info = cat ? CATEGORY_INFO[cat] : { title: "Aplicativo", emoji: "📺" };
  const passos = tutorialLines(app.tutorial_steps).map((l, i) => `${i + 1}. ${l}`).join("\n");
  const code = app.downloader_code?.trim() || "";
  const link = app.store_url?.trim() || "";
  const codeBlock = code ? `📥 *Código no Downloader:* \`${code}\`` : "";
  const linkBlock = link ? `🔗 *Link:* ${link}` : "";
  const credsBlock = creds ? `🔑 *Usuário:* ${creds.usuario}\n🔒 *Senha:* ${creds.senha}\n🌐 *Servidor:* ${creds.servidor}` : "";

  const custom = app.whatsapp_template?.trim();
  if (custom) {
    const vars: Record<string, string> = {
      app: app.name, categoria: info.title, passos, codigo: code, link, usuario: creds?.usuario ?? "", senha: creds?.senha ?? "", servidor: creds?.servidor ?? "",
    };
    return custom.replace(/\{(app|categoria|passos|codigo|link|usuario|senha|servidor)\}/g, (_m, k: string) => vars[k] ?? "").replace(/\n{3,}/g, "\n\n").trim();
  }

  const blocks = [
    `${info.emoji} *Tutorial de Instalação — ${info.title}*\n${app.is_recommended ? "App recomendado" : "App alternativo"}: *${app.name}*`,
    `*Passo a passo:*\n${passos}`,
    codeBlock, linkBlock, credsBlock,
    "Qualquer dúvida durante a instalação, estou à disposição aqui! 🤝",
  ].filter(Boolean);
  return blocks.join("\n\n");
}
