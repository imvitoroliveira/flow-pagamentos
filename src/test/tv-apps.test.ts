import { describe, expect, it } from "vitest";
import {
  APP_CATEGORIES, CATEGORY_INFO, countByCategory, DEFAULT_APPS, FALLBACK_APPS, filterApps, formatAppTutorialMessage, sortApps, tutorialLines, type TvApp,
} from "@/lib/tv-apps";

const app = (o: Partial<TvApp> = {}): TvApp => ({
  id: "1", category: "samsung", name: "IBO Player Pro", is_recommended: true, is_paid: false, downloader_code: null, store_url: null, whatsapp_template: null, sort_order: 10, is_active: true, image_path: null,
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
    const withCode = formatAppTutorialMessage(app({ category: "fire_stick", downloader_code: "785234" }));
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
    const apps = [app({ id: "1" }), app({ id: "2", category: "lg", name: "BOB Player", tutorial_steps: "Abra a Content Store" }), app({ id: "3", category: "lg", name: "Smarters", is_recommended: false, tutorial_steps: "Instale e abra" })];
    expect(filterApps(apps, "lg", "").map((a) => a.id)).toEqual(["2", "3"]);
    expect(filterApps(apps, "all", "CONTENT").map((a) => a.id)).toEqual(["2"]);
    expect(filterApps(apps, "all", "aplicativos").map((a) => a.id)).toEqual(["1"]);
    expect(filterApps(apps, "samsung", "bob")).toEqual([]);
  });
  it("conta apps por categoria", () => {
    const c = countByCategory([app(), app(), app({ category: "roku" })]);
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
