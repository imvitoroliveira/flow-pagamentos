import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { APP_CATEGORIES } from "./tv-apps";

type Ctx = Parameters<typeof import("./admin.server").assertAdmin>[0];
async function guard(context: unknown) {
  const m = await import("./admin.server");
  await m.assertAdmin(context as Ctx);
  return { ...m, ctx: context as Ctx };
}
const fail = (error: string) => ({ ok: false as const, error });

// tv_apps é mais nova que os tipos gerados do Supabase
type Loose = {
  from: (t: string) => {
    insert: (r: unknown) => { select: (c: string) => { single: () => PromiseLike<{ data: unknown; error: Error | null }> } };
    update: (r: unknown) => { eq: (c: string, v: string) => PromiseLike<{ error: Error | null }> };
    delete: () => { eq: (c: string, v: string) => PromiseLike<{ error: Error | null }> };
  };
};

const empty = (v: string | undefined) => (v && v.trim() ? v.trim() : null);

export const tvAppSchema = z.object({
  id: z.string().uuid().optional(),
  category: z.enum(APP_CATEGORIES as [string, ...string[]]),
  name: z.string().trim().min(1, "Informe o nome do app").max(80),
  is_recommended: z.boolean(),
  is_active: z.boolean().default(true),
  downloader_code: z.string().trim().max(32).optional(),
  store_url: z.string().trim().max(500).refine((v) => !v || /^https?:\/\/\S+$/i.test(v), "Link inválido (comece com http:// ou https://)").optional(),
  tutorial_steps: z.string().trim().min(1, "Escreva o passo a passo").max(4000),
  whatsapp_template: z.string().trim().max(4000).optional(),
  sort_order: z.number().int().min(0).max(9999).default(0),
});

export const saveTvApp = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => tvAppSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { ctx, logAdminAction } = await guard(context);
    const sb = ctx.supabase as unknown as Loose;
    const { id, ...rest } = data;
    const row = {
      ...rest, downloader_code: empty(rest.downloader_code), store_url: empty(rest.store_url), whatsapp_template: empty(rest.whatsapp_template),
      updated_at: new Date().toISOString(),
    };
    if (id) {
      const { error } = await sb.from("tv_apps").update(row).eq("id", id);
      if (error) return fail("Não foi possível salvar o aplicativo.");
      await logAdminAction(ctx, { action: "tv_app.update", entity: "tv_app", entity_id: id, details: { name: data.name, category: data.category } });
      return { ok: true as const, id };
    }
    const { data: c, error } = await sb.from("tv_apps").insert(row).select("id").single();
    if (error) return fail("Não foi possível criar o aplicativo. A migração 0020 (tv_apps) está aplicada?");
    const newId = (c as { id: string }).id;
    await logAdminAction(ctx, { action: "tv_app.create", entity: "tv_app", entity_id: newId, details: { name: data.name, category: data.category } });
    return { ok: true as const, id: newId };
  });

export const deleteTvApp = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), name: z.string().max(80).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const { ctx, logAdminAction } = await guard(context);
    const { error } = await (ctx.supabase as unknown as Loose).from("tv_apps").delete().eq("id", data.id);
    if (error) return fail("Não foi possível excluir o aplicativo.");
    await logAdminAction(ctx, { action: "tv_app.delete", entity: "tv_app", entity_id: data.id, details: { name: data.name ?? null } });
    return { ok: true as const };
  });
