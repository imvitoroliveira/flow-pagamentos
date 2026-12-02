import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Copy, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { deleteTvApp, saveTvApp } from "@/lib/tv-apps.functions";
import {
  APP_CATEGORIES, CATEGORY_INFO, countByCategory, FALLBACK_APPS, filterApps, formatAppTutorialMessage, isLocalApp, tutorialLines,
  type AppCategory, type TvApp,
} from "@/lib/tv-apps";
import { PageTitle } from "@/components/admin/coming-soon";
import { Confirm } from "@/components/admin/confirm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, Empty, ErrorState } from "./admin.index";

export const Route = createFileRoute("/_authenticated/admin/apps")({
  head: () => ({ meta: [{ title: "Biblioteca de Apps — Admin NATV" }, { name: "robots", content: "noindex" }] }),
  component: AppsPage,
});

async function copy(text: string, ok: string) {
  try { await navigator.clipboard.writeText(text); toast.success(ok); } catch { toast.error("Não foi possível copiar. Selecione o texto e copie manualmente."); }
}

type Form = { id?: string; category: AppCategory; name: string; is_recommended: boolean; is_active: boolean; downloader_code: string; store_url: string; tutorial_steps: string; whatsapp_template: string; sort_order: number };
const blank = (category: AppCategory = "samsung"): Form => ({ category, name: "", is_recommended: true, is_active: true, downloader_code: "", store_url: "", tutorial_steps: "", whatsapp_template: "", sort_order: 10 });
const toForm = (a: TvApp): Form => ({ id: a.id, category: a.category, name: a.name, is_recommended: a.is_recommended, is_active: a.is_active, downloader_code: a.downloader_code ?? "", store_url: a.store_url ?? "", tutorial_steps: a.tutorial_steps, whatsapp_template: a.whatsapp_template ?? "", sort_order: a.sort_order });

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
      // tv_apps é mais nova que os tipos gerados do Supabase
      const sb = supabase as unknown as { from: (t: string) => { select: (c: string) => { order: (c: string, o: { ascending: boolean }) => PromiseLike<{ data: TvApp[] | null; error: Error | null }> } } };
      const { data, error } = await sb.from("tv_apps").select("*").order("sort_order", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  // banco vazio na primeira abertura → mostra os apps padrão (somente leitura)
  const usingFallback = !q.isLoading && !q.isError && (q.data?.length ?? 0) === 0;
  const apps = useMemo(() => (usingFallback ? FALLBACK_APPS : q.data ?? []), [usingFallback, q.data]);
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

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input aria-label="Buscar aplicativo ou tutorial" placeholder="Buscar por app ou conteúdo do tutorial" className="h-11 pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Button className="h-11" onClick={() => setEdit(blank(cat === "all" ? "samsung" : cat))}><Plus aria-hidden /> Novo Aplicativo</Button>
      </div>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filtrar por marca">
        {(["all", ...APP_CATEGORIES] as const).map((c) => (
          <Button key={c} role="tab" aria-selected={cat === c} variant={cat === c ? "default" : "outline"} className="h-11 shrink-0" onClick={() => setCat(c)}>
            {c === "all" ? "Todos" : CATEGORY_INFO[c].label} <span className="ml-1.5 rounded-full bg-background/20 px-1.5 text-xs">{counts[c]}</span>
          </Button>
        ))}
      </div>

      {usingFallback && <p className="rounded-md border border-amber-500/50 px-3 py-2 text-xs text-amber-500" role="status">Mostrando os apps padrão: a tabela está vazia ou a migração 0020 ainda não foi aplicada. Eles ficam disponíveis para copiar; para editar, aplique a migração.</p>}

      {q.isLoading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-56" />)}</div>
      ) : q.isError ? (
        <Card><ErrorState onRetry={() => q.refetch()} /></Card>
      ) : !shown.length ? (
        <Card><Empty msg="Nenhum aplicativo encontrado." hint="Ajuste a busca ou o filtro, ou cadastre um novo aplicativo." /></Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((a) => <AppCard key={a.id} a={a} onEdit={() => setEdit(toForm(a))} onDelete={() => remove(a)} />)}
        </div>
      )}

      {edit && <AppDialog init={edit} save={save} onClose={() => setEdit(null)} onSaved={async () => { setEdit(null); await refresh(); }} />}
    </div>
  );
}

function AppCard({ a, onEdit, onDelete }: { a: TvApp; onEdit: () => void; onDelete: () => void }) {
  const [full, setFull] = useState(false);
  const lines = tutorialLines(a.tutorial_steps);
  const local = isLocalApp(a);
  return (
    <section className={`glass flex flex-col gap-3 rounded-2xl border p-4 ${a.is_active ? "" : "opacity-60"}`}>
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-display text-base font-semibold">{a.name}</h2>
        <div className="flex shrink-0 gap-1">
          <Button variant="ghost" size="icon" className="size-11" aria-label={`Editar ${a.name}`} disabled={local} onClick={onEdit}><Pencil aria-hidden /></Button>
          <Confirm trigger={<Button variant="ghost" size="icon" className="size-11" aria-label={`Excluir ${a.name}`} disabled={local}><Trash2 aria-hidden /></Button>}
            title="Excluir aplicativo?" description={<>O tutorial de <strong>{a.name}</strong> será removido da biblioteca. Esta ação não pode ser desfeita.</>} confirmLabel="Excluir" onConfirm={onDelete} />
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Badge variant="secondary">{CATEGORY_INFO[a.category]?.label ?? a.category}</Badge>
        {a.is_recommended ? <Badge>⭐ Recomendado</Badge> : <Badge variant="outline">Alternativo</Badge>}
        {!a.is_active && <Badge variant="outline">Inativo</Badge>}
      </div>

      {a.downloader_code && (
        <div className="flex items-center justify-between gap-2 rounded-md border bg-muted/10 px-3 py-2">
          <div><p className="text-[11px] text-muted-foreground">Código no Downloader</p><p className="font-mono text-base font-semibold">{a.downloader_code}</p></div>
          <Button variant="ghost" size="icon" className="size-11" aria-label="Copiar código do Downloader" onClick={() => copy(a.downloader_code ?? "", "Código copiado!")}><Copy aria-hidden /></Button>
        </div>
      )}

      <ol className={`list-decimal space-y-1 pl-5 text-sm text-muted-foreground ${full ? "" : "line-clamp-4"}`}>
        {lines.map((l, i) => <li key={i}>{l.replace(/\*/g, "")}</li>)}
      </ol>
      {lines.length > 3 && <button type="button" className="self-start text-xs text-primary underline-offset-2 hover:underline" onClick={() => setFull((v) => !v)}>{full ? "Ver menos" : "Ver completo"}</button>}

      <Button className="mt-auto h-11" onClick={() => copy(formatAppTutorialMessage(a), "Tutorial copiado!")}><Copy aria-hidden /> Copiar Tutorial p/ WhatsApp</Button>
    </section>
  );
}

function AppDialog({ init, save, onClose, onSaved }: {
  init: Form; save: ReturnType<typeof useServerFn<typeof saveTvApp>>; onClose: () => void; onSaved: () => Promise<void>;
}) {
  const [f, setF] = useState<Form>(init);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const { id, ...rest } = f;
      const r = await save({ data: { ...(id ? { id } : {}), ...rest } });
      if (!r.ok) { toast.error(r.error); return; }
      toast.success(id ? "Aplicativo atualizado." : "Aplicativo criado.");
      await onSaved();
    } catch (err) {
      toast.error(err instanceof Error && err.message.includes("[") ? "Confira os campos do formulário." : "Não foi possível salvar.");
    } finally { setBusy(false); }
  }

  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{f.id ? "Editar aplicativo" : "Novo aplicativo"}</DialogTitle>
          <DialogDescription>Um passo por linha: a numeração é feita automaticamente na mensagem.</DialogDescription>
        </DialogHeader>
        <form id="app-form" onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="app-cat">Categoria</Label>
            <Select value={f.category} onValueChange={(v) => set("category", v as AppCategory)}>
              <SelectTrigger id="app-cat" className="h-11"><SelectValue /></SelectTrigger>
              <SelectContent>{APP_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{CATEGORY_INFO[c].label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="app-name">Nome do aplicativo</Label>
            <Input id="app-name" className="h-11" required maxLength={80} value={f.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div className="flex items-center justify-between gap-3 rounded-md border px-3 py-2">
            <Label htmlFor="app-rec">Recomendação principal</Label>
            <Switch id="app-rec" checked={f.is_recommended} onCheckedChange={(v) => set("is_recommended", v)} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="app-code">Código do Downloader (opcional)</Label>
              <Input id="app-code" className="h-11 font-mono" maxLength={32} value={f.downloader_code} onChange={(e) => set("downloader_code", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="app-order">Ordem</Label>
              <Input id="app-order" className="h-11" type="number" min={0} max={9999} value={f.sort_order} onChange={(e) => set("sort_order", Math.max(0, Math.round(Number(e.target.value) || 0)))} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="app-url">Link da loja / download (opcional)</Label>
            <Input id="app-url" className="h-11" inputMode="url" placeholder="https://" maxLength={500} value={f.store_url} onChange={(e) => set("store_url", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="app-steps">Instruções / tutorial</Label>
            <Textarea id="app-steps" rows={6} required maxLength={4000} value={f.tutorial_steps} onChange={(e) => set("tutorial_steps", e.target.value)}
              placeholder={"Abra a loja de aplicativos da sua TV\nPesquise por *Nome do App* e instale\nMe envie o código que aparece na tela"} />
            <p className="text-xs text-muted-foreground">Use *asteriscos* para negrito no WhatsApp.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="app-tpl">Mensagem personalizada (opcional)</Label>
            <Textarea id="app-tpl" rows={4} maxLength={4000} value={f.whatsapp_template} onChange={(e) => set("whatsapp_template", e.target.value)} />
            <p className="text-xs text-muted-foreground">Variáveis: {"{app} {categoria} {passos} {codigo} {link}"}. Vazio = mensagem padrão.</p>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-md border px-3 py-2">
            <Label htmlFor="app-active">Ativo</Label>
            <Switch id="app-active" checked={f.is_active} onCheckedChange={(v) => set("is_active", v)} />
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
