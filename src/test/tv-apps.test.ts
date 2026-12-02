import { describe, expect, it } from "vitest";
import {
  appCategories, APP_CATEGORIES, CATEGORY_INFO, countByCategory, DEFAULT_APPS, FALLBACK_APPS, filterApps, formatAppTutorialMessage, sortApps, tutorialLines, type TvApp,
} from "@/lib/tv-apps";

const app = (o: Partial<TvApp> = {}): TvApp => ({
  id: "1", categories: ["samsung"], name: "IBO Player Pro", is_recommended: true, is_paid: false, downloader_code: null, store_url: null, whatsapp_template: null, sort_order: 10, is_active: true, image_path: null,
  tutorial_steps: "Abra a loja de aplicativos da sua Samsung\nPesquise por *IBO Player* e instale\nAbra o app e me envie o Device ID e Device Key que aparecem na tela!", ...o,
});

describe("formatAppTutorialMessage", () => {
  it("gera a mensagem com negritos, passos numerados e despedida", () => {
    expect(formatAppTutorialMessage(app())).toBe(
      "📺 *Tutorial de Instalação — Samsung Smart TV*\nApp recomendado: *IBO Player Pro*\n\n*Passo a passo:*\n1. Abra a loja de aplicativos da sua Samsung\n2. Pesquise por *IBO Player* e instale\n3. Abra o app e me envie o Device ID e Device Key que aparecem na tela!\n\nQualquer dúvida durante a instalação, estou à disposição aqui! 🤝",
    );
  });
  it("app alternativo é rotulado como alternativo", () => {
    expect(formatAppTutorialMessage(app({ is_recommended: false }))).toContain("App alternativo: *IBO Player Pro*");
  });
  it("inclui o bloco do Downloader quando há código e omite quando nulo ou vazio", () => {
    const withCode = formatAppTutorialMessage(app({ categories: ["fire_stick"], downloader_code: "785234" }));
    expect(withCode).toContain("📥 *Código no Downloader:* `785234`");
    expect(withCode.indexOf("Código no Downloader")).toBeGreaterThan(withCode.indexOf("Passo a passo"));
    expect(formatAppTutorialMessage(app())).not.toContain("Downloader:");
    expect(formatAppTutorialMessage(app({ downloader_code: "  " }))).not.toContain("Downloader:");
  });
  it("inclui link e credenciais de teste quando informados", () => {
    const m = formatAppTutorialMessage(app({ store_url: "https://loja.example/app" }), { usuario: "u1", senha: "s1", servidor: "natv.pm" });
    expect(m).toContain("🔗 *Link:* https://loja.example/app");
    expect(m).toContain("🔑 *Usuário:* u1");
    expect(m).toContain("🔒 *Senha:* s1");
    expect(m).toContain("🌐 *Servidor:* natv.pm");
  });
  it("mensagem personalizada interpola variáveis e ignora linhas vazias em excesso", () => {
    const m = formatAppTutorialMessage(app({ downloader_code: "99", whatsapp_template: "Oi! Instale {app} ({categoria}):\n{passos}\n\n\n\nCódigo: {codigo}" }));
    expect(m).toBe("Oi! Instale IBO Player Pro (Samsung Smart TV):\n1. Abra a loja de aplicativos da sua Samsung\n2. Pesquise por *IBO Player* e instale\n3. Abra o app e me envie o Device ID e Device Key que aparecem na tela!\n\nCódigo: 99");
  });
});

describe("passos do tutorial", () => {
  it("renumera, remove marcadores e linhas vazias e aceita CRLF", () => {
    expect(tutorialLines("1. Primeiro\r\n\r\n2) Segundo\n- Terceiro\n• Quarto\n  Quinto  ")).toEqual(["Primeiro", "Segundo", "Terceiro", "Quarto", "Quinto"]);
    const m = formatAppTutorialMessage(app({ tutorial_steps: "1. A\n2. B\n\n3. C" }));
    expect(m).toContain("1. A\n2. B\n3. C");
  });
  it("não remove números que fazem parte do texto", () => {
    expect(tutorialLines("4K é suportado\n2 vezes")).toEqual(["4K é suportado", "2 vezes"]);
  });
});

describe("categorias, ordenação e busca", () => {
  it("todas as categorias têm rótulo e título", () => {
    for (const c of APP_CATEGORIES) { expect(CATEGORY_INFO[c].label).toBeTruthy(); expect(CATEGORY_INFO[c].title).toBeTruthy(); }
  });
  it("recomendados primeiro, depois ordem e nome", () => {
    const s = sortApps([
      app({ id: "a", name: "Zeta", is_recommended: false, sort_order: 1 }),
      app({ id: "b", name: "Beta", sort_order: 20 }),
      app({ id: "c", name: "Alfa", sort_order: 20 }),
      app({ id: "d", name: "Primeiro", sort_order: 5 }),
    ]);
    expect(s.map((x) => x.id)).toEqual(["d", "c", "b", "a"]);
  });
  it("filtra por categoria e busca sem acento/maiúsculas no nome e no tutorial", () => {
    const apps = [app({ id: "1" }), app({ id: "2", categories: ["lg"], name: "BOB Player", tutorial_steps: "Abra a Content Store" }), app({ id: "3", categories: ["lg"], name: "Smarters", is_recommended: false, tutorial_steps: "Instale e abra" })];
    expect(filterApps(apps, "lg", "").map((a) => a.id)).toEqual(["2", "3"]);
    expect(filterApps(apps, "all", "CONTENT").map((a) => a.id)).toEqual(["2"]);
    expect(filterApps(apps, "all", "aplicativos").map((a) => a.id)).toEqual(["1"]);
    expect(filterApps(apps, "samsung", "bob")).toEqual([]);
  });
  it("conta apps por categoria", () => {
    const c = countByCategory([app(), app(), app({ categories: ["roku"] })]);
    expect(c).toMatchObject({ all: 3, samsung: 2, roku: 1, lg: 0 });
  });
});

describe("apps padrão", () => {
  it("cobrem todas as categorias, com passos e sem códigos inventados", () => {
    expect(new Set(DEFAULT_APPS.map((a) => a.category))).toEqual(new Set(APP_CATEGORIES));
    expect(FALLBACK_APPS.every((a) => a.tutorial_steps.trim() && a.downloader_code === null && a.is_active)).toBe(true);
    expect(DEFAULT_APPS.filter((a) => a.category === "samsung").map((a) => a.name)).toEqual(["IBO Player Pro", "SmartOne IPTV"]);
  });
});

describe("app em várias categorias", () => {
  const multi = app({ id: "m", name: "Downloader", categories: ["android_tv", "fire_stick", "tv_box"], downloader_code: "123456" });
  const lg = app({ id: "l", categories: ["lg"], name: "BOB Player", tutorial_steps: "Abra a Content Store" });
  const apps = [multi, lg];

  it("aparece no filtro de cada categoria associada e em nenhuma outra", () => {
    for (const c of ["android_tv", "fire_stick", "tv_box"] as const) expect(filterApps(apps, c, "").map((a) => a.id)).toEqual(["m"]);
    expect(filterApps(apps, "lg", "").map((a) => a.id)).toEqual(["l"]);
    expect(filterApps(apps, "samsung", "")).toEqual([]);
    expect(filterApps(apps, "all", "").map((a) => a.id).sort()).toEqual(["l", "m"]);
  });
  it("a busca considera os rótulos de todas as categorias", () => {
    expect(filterApps(apps, "all", "fire tv").map((a) => a.id)).toEqual(["m"]);
    expect(filterApps(apps, "all", "tv box").map((a) => a.id)).toEqual(["m"]);
    expect(filterApps(apps, "all", "webos").map((a) => a.id)).toEqual(["l"]);
  });
  it("countByCategory conta o mesmo app em cada categoria e uma vez no total", () => {
    const c = countByCategory(apps);
    expect(c).toMatchObject({ all: 2, android_tv: 1, fire_stick: 1, tv_box: 1, lg: 1, samsung: 0 });
  });
  it("a mensagem respeita a categoria alvo; sem alvo usa a primeira", () => {
    expect(formatAppTutorialMessage(multi, null, "fire_stick")).toContain("🔥 *Tutorial de Instalação — Fire TV Stick*");
    expect(formatAppTutorialMessage(multi, null, "tv_box")).toContain("📦 *Tutorial de Instalação — TV Box*");
    expect(formatAppTutorialMessage(multi)).toContain("📺 *Tutorial de Instalação — Android TV*");
    expect(formatAppTutorialMessage(multi, null, "fire_stick")).toContain("`123456`");
  });
  it("{categoria} do modelo personalizado usa a categoria alvo", () => {
    const m = formatAppTutorialMessage({ ...multi, whatsapp_template: "Instale no {categoria}" }, null, "fire_stick");
    expect(m).toBe("Instale no Fire TV Stick");
  });
  it("registros antigos (só category) continuam funcionando", () => {
    const old = { name: "X", is_recommended: true, tutorial_steps: "a", downloader_code: null, category: "roku" as const };
    expect(appCategories(old)).toEqual(["roku"]);
    expect(appCategories({ categories: [], category: "pc" })).toEqual(["pc"]);
    expect(appCategories({ categories: ["lg", "lg", "xx" as never] })).toEqual(["lg"]);
    expect(countByCategory([old]).roku).toBe(1);
    expect(formatAppTutorialMessage(old)).toContain("Roku");
  });
  it("seed padrão preenche categories com a categoria de cada app", () => {
    expect(FALLBACK_APPS.every((a, i) => a.categories.length === 1 && a.categories[0] === DEFAULT_APPS[i]!.category)).toBe(true);
  });
});
