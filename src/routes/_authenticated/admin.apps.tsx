import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ChevronDown, Copy, ImageIcon, Loader2, Pencil, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { deleteTvApp, saveTvApp, uploadTvAppImage, discardTvAppImage } from "@/lib/tv-apps.functions";
import {
  APP_CATEGORIES, appCategories, CATEGORY_INFO, countByCategory, filterApps, formatAppTutorialMessage, tutorialLines,
  type AppCategory, type TvApp,
} from "@/lib/tv-apps";
import { TV_APP_IMAGE_BUCKET, validateAppImage } from "@/lib/tv-app-images";
import { PageTitle } from "@/components/admin/coming-soon";
import { Confirm } from "@/components/admin/confirm";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, Empty, ErrorState } from "./admin.index";

export const Route = createFileRoute("/_authenticated/admin/apps")({
  head: () => ({ meta: [{ title: "Biblioteca de Apps — Admin NATV" }, { name: "robots", content: "noindex" }, { name: "description", content: "Catálogo de aplicativos e tutoriais de instalação NATV por dispositivo." }, { property: "og:title", content: "Biblioteca de Apps — NATV" }, { property: "og:description", content: "Aplicativos e instruções de instalação por marca de TV." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AppsPage,
});

async function copy(text: string, ok: string) {
  try { await navigator.clipboard.writeText(text); toast.success(ok); } catch { toast.error("Não foi possível copiar. Selecione o texto e copie manualmente."); }
}

type Form = { image_path: string | null; image_url?: string | null; id?: string; categories: AppCategory[]; name: string; is_recommended: boolean; is_paid: boolean; is_active: boolean; downloader_code: string; store_url: string; tutorial_steps: string; whatsapp_template: string; sort_order: number };
const blank = (category: AppCategory = "samsung"): Form => ({ image_path: null, categories: [category], name: "", is_recommended: true, is_paid: false, is_active: true, downloader_code: "", store_url: "", tutorial_steps: "", whatsapp_template: "", sort_order: 10 });
const toForm = (a: TvApp): Form => ({ image_path: a.image_path, image_url: a.image_url ?? null, id: a.id, categories: appCategories(a), name: a.name, is_recommended: a.is_recommended, is_paid: a.is_paid ?? false, is_active: a.is_active, downloader_code: a.downloader_code ?? "", store_url: a.store_url ?? "", tutorial_steps: a.tutorial_steps, whatsapp_template: a.whatsapp_template ?? "", sort_order: a.sort_order });

function AppsPage() {
  const qc = useQueryClient();
  const save = useServerFn(saveTvApp);
  const del = useServerFn(deleteTvApp);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<AppCategory | "all">("all");
  const [edit, setEdit] = useState<Form | null>(null);

  const q = useQuery({
    queryKey: ["tv_apps"], staleTime: 30_000,
    queryFn: async () => {
      const { data, error } = await supabase.from("tv_apps").select("*").order("sort_order", { ascending: true }).limit(500);
      if (error) throw error;
      const paths = [...new Set((data ?? []).flatMap((a) => a.image_path ? [a.image_path] : []))];
      const urls = new Map<string, string>();
      if (paths.length) {
        const signed = await supabase.storage.from(TV_APP_IMAGE_BUCKET).createSignedUrls(paths, 3600);
        if (signed.error) throw signed.error;
        for (const image of signed.data ?? []) if (image.path && image.signedUrl) urls.set(image.path, image.signedUrl);
      }
      return (data ?? []).map((a) => ({ ...a, category: a.category as AppCategory, categories: appCategories({ categories: (a as { categories?: string[] }).categories as AppCategory[] | undefined, category: a.category as AppCategory }), image_url: a.image_path ? urls.get(a.image_path) ?? null : null }));
    },
  });

  const apps = useMemo(() => q.data ?? [], [q.data]);
  const counts = useMemo(() => countByCategory(apps), [apps]);
  const shown = useMemo(() => filterApps(apps, cat, search), [apps, cat, search]);
  const refresh = () => qc.invalidateQueries({ queryKey: ["tv_apps"] });

  async function remove(a: TvApp) {
    const r = await del({ data: { id: a.id, name: a.name } });
    if (!r.ok) { toast.error(r.error); return; }
    toast.success("Aplicativo excluído.");
    await refresh();
  }

  return (
    <div className="space-y-4">
      <PageTitle title="Biblioteca de Aplicativos" subtitle="Copie o tutorial de instalação pronto para o WhatsApp conforme a marca da TV do cliente." />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md lg:max-w-lg">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input aria-label="Buscar aplicativo ou tutorial" placeholder="Buscar por app ou conteúdo do tutorial" className="h-11 pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Button className="h-11 sm:shrink-0" onClick={() => setEdit(blank(cat === "all" ? "samsung" : cat))}><Plus aria-hidden /> Novo Aplicativo</Button>
      </div>

      <div className="-mx-4 flex scroll-smooth gap-2 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Filtrar por marca">
        {(["all", ...APP_CATEGORIES] as const).map((c) => (
          <Button key={c} role="tab" aria-selected={cat === c} variant={cat === c ? "default" : "outline"} className="h-11 shrink-0" onClick={() => setCat(c)}>
            {c === "all" ? "Todos" : CATEGORY_INFO[c].label} <span className="ml-1.5 rounded-full bg-background/20 px-1.5 text-xs">{counts[c]}</span>
          </Button>
        ))}
      </div>

      {q.isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-64" />)}</div>
      ) : q.isError ? (
        <Card><ErrorState onRetry={() => q.refetch()} /></Card>
      ) : !shown.length ? (
        <Card><Empty msg="Nenhum aplicativo encontrado." hint="Ajuste a busca ou o filtro, ou cadastre um novo aplicativo." /></Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {shown.map((a) => <AppCard key={a.id} a={a} activeCat={cat} onEdit={() => setEdit(toForm(a))} onDelete={() => remove(a)} />)}
        </div>
      )}

      {edit && <AppDialog init={edit} save={save} onClose={() => setEdit(null)} onSaved={async () => { setEdit(null); await refresh(); }} />}
    </div>
  );
}

function AppCard({ a, activeCat, onEdit, onDelete }: { a: TvApp; activeCat: AppCategory | "all"; onEdit: () => void; onDelete: () => void }) {
  const [full, setFull] = useState(false);
  const lines = tutorialLines(a.tutorial_steps);
  const cats = appCategories(a);
  const shownCats = cats.slice(0, 3);
  const hiddenCats = cats.slice(3);
  const multi = activeCat === "all" && cats.length > 1;
  const target = activeCat !== "all" && cats.includes(activeCat) ? activeCat : cats[0];
  const copyFor = (c: AppCategory | undefined) => copy(formatAppTutorialMessage(a, null, c), c ? `Tutorial copiado (${CATEGORY_INFO[c].title})!` : "Tutorial copiado!");
  return (
    <section className={`glass flex h-full flex-col gap-3 rounded-2xl border p-4 ${a.is_active ? "" : "opacity-60"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-12 shrink-0 sm:size-14 items-center justify-center overflow-hidden rounded-md border bg-muted/20">
            {a.image_url ? <img src={a.image_url} alt={`Ícone de ${a.name}`} className="size-full object-contain" loading="lazy" /> : <ImageIcon className="size-6 text-muted-foreground" aria-hidden />}
          </div>
          <h2 className="min-w-0 break-words font-display text-sm font-semibold leading-snug sm:text-base">{a.name}</h2>
        </div>
        <div className="-mr-1 -mt-1 flex shrink-0 gap-0.5">
          <Button variant="ghost" size="icon" className="size-11" aria-label={`Editar ${a.name}`} onClick={onEdit}><Pencil aria-hidden /></Button>
          <Confirm trigger={<Button variant="ghost" size="icon" className="size-11" aria-label={`Excluir ${a.name}`}><Trash2 aria-hidden /></Button>}
            title="Excluir aplicativo?" description={<>O tutorial de <strong>{a.name}</strong> será removido da biblioteca. Esta ação não pode ser desfeita.</>} confirmLabel="Excluir" onConfirm={onDelete} />
        </div>
      </div>
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Status">
          {a.is_paid ? <Badge className="border-transparent bg-red-600 text-white hover:bg-red-600">Pago</Badge> : <Badge className="border-transparent bg-emerald-600 text-white hover:bg-emerald-600">Grátis</Badge>}
          {a.is_recommended ? <Badge>⭐ Recomendado</Badge> : <Badge variant="outline">Alternativo</Badge>}
          {!a.is_active && <Badge variant="outline">Inativo</Badge>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5 border-t pt-1.5" aria-label="Dispositivos suportados">
          {shownCats.map((c) => <Badge key={c} variant="secondary" className="max-w-full truncate">{CATEGORY_INFO[c].emoji} {CATEGORY_INFO[c].label}</Badge>)}
          {hiddenCats.length > 0 && (
            <Badge variant="outline" title={hiddenCats.map((c) => CATEGORY_INFO[c].label).join(", ")} aria-label={`Mais ${hiddenCats.length}: ${hiddenCats.map((c) => CATEGORY_INFO[c].label).join(", ")}`}>+{hiddenCats.length}</Badge>
          )}
        </div>
      </div>

      {a.downloader_code && (
        <div className="flex items-center justify-between gap-2 rounded-md border bg-muted/10 px-3 py-2">
          <div><p className="text-[11px] text-muted-foreground">Código no Downloader</p><p className="font-mono text-base font-semibold">{a.downloader_code}</p></div>
          <Button variant="ghost" size="icon" className="size-11" aria-label="Copiar código do Downloader" onClick={() => copy(a.downloader_code ?? "", "Código copiado!")}><Copy aria-hidden /></Button>
        </div>
      )}

      <div className="flex min-h-28 flex-col">
        <ol className={`list-decimal space-y-1 pl-5 text-sm text-muted-foreground ${full ? "" : "line-clamp-4"}`}>
          {lines.map((l, i) => <li key={i}>{l.replace(/\*/g, "")}</li>)}
        </ol>
        {lines.length > 3 && <Button type="button" variant="link" className="h-11 self-start px-0 text-xs" onClick={() => setFull((v) => !v)}>{full ? "Ver menos" : "Ver completo"}</Button>}
      </div>

      <div className="mt-auto flex gap-2 pt-1">
        <Button className="h-11 min-w-0 flex-1 whitespace-nowrap" onClick={() => copyFor(target)}>
          <Copy className="shrink-0" aria-hidden />
          <span className="truncate sm:hidden">Copiar Tutorial</span>
          <span className="hidden truncate sm:inline">Copiar Tutorial p/ WhatsApp{multi && target ? ` (${CATEGORY_INFO[target].title})` : ""}</span>
        </Button>
        {multi && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" size="icon" className="size-11 shrink-0" aria-label="Escolher o modelo de TV para copiar"><ChevronDown aria-hidden /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {cats.map((c) => <DropdownMenuItem key={c} className="min-h-11" onSelect={() => copyFor(c)}>{CATEGORY_INFO[c].emoji} Copiar para {CATEGORY_INFO[c].label}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </section>
  );
}

function AppDialog({ init, save, onClose, onSaved }: {
  init: Form; save: ReturnType<typeof useServerFn<typeof saveTvApp>>; onClose: () => void; onSaved: () => Promise<void>;
}) {
  const [f, setF] = useState<Form>(init);
  const [busy, setBusy] = useState(false);
  const [catError, setCatError] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(init.image_url ?? null);
  const fileInput = useRef<HTMLInputElement>(null);
  const upload = useServerFn(uploadTvAppImage);
  const discard = useServerFn(discardTvAppImage);
  useEffect(() => {
    if (!file) { setPreview(f.image_path ? init.image_url ?? null : null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file, f.image_path, init.image_url]);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));
  const toggleCat = (c: AppCategory) => {
    setCatError(false);
    setF((p) => ({ ...p, categories: p.categories.includes(c) ? p.categories.filter((x) => x !== c) : APP_CATEGORIES.filter((x) => x === c || p.categories.includes(x)) }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!f.categories.length) { setCatError(true); return; }
    setBusy(true);
    let uploaded: string | null = null;
    let saved = false;
    try {
      const { id, image_url: _url, ...rest } = f;
      if (file) {
        const body = new FormData(); body.set("image", file);
        uploaded = (await upload({ data: body })).path;
        rest.image_path = uploaded;
      }
      const r = await save({ data: { ...(id ? { id } : {}), ...rest } });
      if (!r.ok) { toast.error(r.error); return; }
      saved = true;
      toast.success(id ? "Aplicativo atualizado." : "Aplicativo criado.");
      await onSaved();
    } catch (err) {
      toast.error(err instanceof Error && err.message.includes("[") ? "Confira os campos do formulário." : err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      if (uploaded && !saved) await discard({ data: { path: uploaded } }).catch(() => undefined);
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(o) => { if (!o && !busy) onClose(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl lg:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{f.id ? "Editar aplicativo" : "Novo aplicativo"}</DialogTitle>
          <DialogDescription>Um passo por linha: a numeração é feita automaticamente na mensagem.</DialogDescription>
        </DialogHeader>
        <form id="app-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3">
            <fieldset className="space-y-1.5">
              <legend className="text-sm font-medium">Modelos de TV / dispositivos</legend>
              <div className="flex flex-wrap gap-1.5">
                {APP_CATEGORIES.map((c) => {
                  const on = f.categories.includes(c);
                  return (
                    <Button key={c} type="button" aria-pressed={on} variant={on ? "default" : "outline"} className="h-11 px-3 text-xs sm:h-9" onClick={() => toggleCat(c)}>
                      <span aria-hidden>{CATEGORY_INFO[c].emoji}</span> {CATEGORY_INFO[c].label}
                    </Button>
                  );
                })}
              </div>
              {catError && <p className="text-xs text-destructive" role="alert">Selecione ao menos um modelo de TV/dispositivo.</p>}
            </fieldset>

            <div className="space-y-1.5">
              <Label htmlFor="app-name">Nome do aplicativo</Label>
              <Input id="app-name" className="h-11" required maxLength={80} value={f.name} onChange={(e) => set("name", e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="app-image">Imagem do aplicativo (opcional)</Label>
              <div className="flex items-center gap-3">
                <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted/20">
                  {preview ? <img src={preview} alt="Prévia da imagem do aplicativo" className="size-full object-contain" /> : <ImageIcon className="size-7 text-muted-foreground" aria-hidden />}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Input ref={fileInput} id="app-image" type="file" className="sr-only" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={(e) => {
                    const selected = e.target.files?.[0];
                    if (!selected) return;
                    const error = validateAppImage(selected);
                    if (error) { toast.error(error); e.target.value = ""; return; }
                    setFile(selected);
                  }} />
                  <Button type="button" variant="outline" className="h-11" disabled={busy} onClick={() => fileInput.current?.click()}><Upload aria-hidden /> {preview ? "Trocar imagem" : "Enviar imagem"}</Button>
                  {preview && <Button type="button" variant="ghost" className="size-11" size="icon" disabled={busy} aria-label="Remover imagem" onClick={() => { setFile(null); set("image_path", null); if (fileInput.current) fileInput.current.value = ""; }}><X aria-hidden /></Button>}
                </div>
              </div>
              <p className="text-xs text-muted-foreground">PNG, JPG ou WebP · até 2 MB</p>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="group" aria-label="Status do aplicativo">
              <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                <Label htmlFor="app-rec" className="text-xs">Recomendado</Label>
                <Switch id="app-rec" checked={f.is_recommended} onCheckedChange={(v) => set("is_recommended", v)} />
              </div>
              <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-2" title="Desligado = grátis">
                <Label htmlFor="app-paid" className="text-xs">Pago</Label>
                <Switch id="app-paid" checked={f.is_paid} onCheckedChange={(v) => set("is_paid", v)} aria-label="App pago (desligado = grátis)" />
              </div>
              <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                <Label htmlFor="app-active" className="text-xs">Ativo</Label>
                <Switch id="app-active" checked={f.is_active} onCheckedChange={(v) => set("is_active", v)} />
              </div>
            </div>

            <div className="grid grid-cols-[1fr_6rem] gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="app-code">Código do Downloader (opcional)</Label>
                <Input id="app-code" className="h-11 font-mono" maxLength={32} value={f.downloader_code} onChange={(e) => set("downloader_code", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="app-order">Ordem</Label>
                <Input id="app-order" className="h-11" type="number" min={0} max={9999} value={f.sort_order} onChange={(e) => set("sort_order", Math.max(0, Math.round(Number(e.target.value) || 0)))} />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="app-url">Link da loja / download (opcional)</Label>
              <Input id="app-url" className="h-11" inputMode="url" placeholder="https://" maxLength={500} value={f.store_url} onChange={(e) => set("store_url", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="app-steps">Instruções / tutorial</Label>
              <Textarea id="app-steps" rows={8} className="min-h-40" required maxLength={4000} value={f.tutorial_steps} onChange={(e) => set("tutorial_steps", e.target.value)}
                placeholder={"Abra a loja de aplicativos da sua TV\nPesquise por *Nome do App* e instale\nMe envie o código que aparece na tela"} />
              <p className="text-xs text-muted-foreground">Um passo por linha. Use *asteriscos* para negrito no WhatsApp.</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="app-tpl">Mensagem personalizada (opcional)</Label>
              <Textarea id="app-tpl" rows={4} className="min-h-24" maxLength={4000} value={f.whatsapp_template} onChange={(e) => set("whatsapp_template", e.target.value)} />
              <p className="text-xs text-muted-foreground">Variáveis: {"{app} {categoria} {passos} {codigo} {link}"}. Vazio = mensagem padrão.</p>
            </div>
          </div>
        </form>
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" className="h-11" onClick={onClose} disabled={busy}>Cancelar</Button>
          <Button type="submit" form="app-form" className="h-11" disabled={busy}>{busy && <Loader2 className="animate-spin" aria-hidden />} Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
