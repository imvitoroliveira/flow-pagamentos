import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { APP_CATEGORIES } from "./tv-apps";
import { TV_APP_IMAGE_BUCKET, validateAppImage, isAppImagePath } from "./tv-app-images";

type Ctx = Parameters<typeof import("./admin.server").assertAdmin>[0];
async function guard(context: unknown) {
  const m = await import("./admin.server");
  await m.assertAdmin(context as Ctx);
  return { ...m, ctx: context as Ctx };
}
const fail = (error: string) => ({ ok: false as const, error });

const empty = (v: string | undefined) => (v && v.trim() ? v.trim() : null);

export const tvAppSchema = z.object({
  id: z.string().uuid().optional(),
  categories: z.array(z.enum(APP_CATEGORIES as [string, ...string[]])).min(1, "Selecione ao menos um modelo de TV/dispositivo").transform((c) => [...new Set(c)]),
  name: z.string().trim().min(1, "Informe o nome do app").max(80),
  is_recommended: z.boolean(),
  is_paid: z.boolean().default(false),
  is_active: z.boolean().default(true),
  image_path: z.string().refine(isAppImagePath, "Imagem inválida").nullable().optional(),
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
    const sb = ctx.supabase;
    const { id, ...rest } = data;
    const row = {
      ...rest, category: rest.categories[0] as string, downloader_code: empty(rest.downloader_code), store_url: empty(rest.store_url), whatsapp_template: empty(rest.whatsapp_template),
      updated_at: new Date().toISOString(),
    };
    if (id) {
      const { data: previous } = await sb.from("tv_apps").select("image_path").eq("id", id).single();
      const { error } = await sb.from("tv_apps").update(row).eq("id", id);
      if (error) return fail("Não foi possível salvar o aplicativo.");
      if (previous?.image_path && data.image_path !== undefined && previous.image_path !== data.image_path) {
        await sb.storage.from(TV_APP_IMAGE_BUCKET).remove([previous.image_path]);
      }
      await logAdminAction(ctx, { action: "tv_app.update", entity: "tv_app", entity_id: id, details: { name: data.name, categories: data.categories } });
      return { ok: true as const, id };
    }
    const { data: c, error } = await sb.from("tv_apps").insert(row).select("id").single();
    if (error || !c) return fail("Não foi possível criar o aplicativo.");
    const newId = c.id;
    await logAdminAction(ctx, { action: "tv_app.create", entity: "tv_app", entity_id: newId, details: { name: data.name, categories: data.categories } });
    return { ok: true as const, id: newId };
  });

export const deleteTvApp = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), name: z.string().max(80).optional() }).parse(d))
  .handler(async ({ data, context }) => {
    const { ctx, logAdminAction } = await guard(context);
    const { data: previous } = await ctx.supabase.from("tv_apps").select("image_path").eq("id", data.id).single();
    const { error } = await ctx.supabase.from("tv_apps").delete().eq("id", data.id);
    if (error) return fail("Não foi possível excluir o aplicativo.");
    if (previous?.image_path) await ctx.supabase.storage.from(TV_APP_IMAGE_BUCKET).remove([previous.image_path]);
    await logAdminAction(ctx, { action: "tv_app.delete", entity: "tv_app", entity_id: data.id, details: { name: data.name ?? null } });
    return { ok: true as const };
  });


export const uploadTvAppImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: FormData) => data)
  .handler(async ({ data, context }) => {
    const { ctx, logAdminAction } = await guard(context);
    const file = data.get("image");
    if (!(file instanceof File)) throw new Error("Selecione uma imagem.");
    const invalid = validateAppImage(file);
    if (invalid) throw new Error(invalid);
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const png = bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71;
    const jpg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
    const webp = new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
    if (!(file.type === "image/png" ? png : file.type === "image/jpeg" ? jpg : webp)) throw new Error("Arquivo de imagem inválido.");
    const ext = file.type === "image/png" ? "png" : file.type === "image/jpeg" ? "jpg" : "webp";
    const path = `apps/${crypto.randomUUID()}.${ext}`;
    const { error } = await ctx.supabase.storage.from(TV_APP_IMAGE_BUCKET).upload(path, buffer, { contentType: file.type, upsert: false });
    if (error) throw new Error("Não foi possível enviar a imagem. Tente novamente.");
    await logAdminAction(ctx, { action: "tv_app.image_upload", entity: "tv_app_image", entity_id: path });
    return { path };
  });

export const discardTvAppImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ path: z.string().refine(isAppImagePath) }).parse(data))
  .handler(async ({ data, context }) => {
    const { ctx, logAdminAction } = await guard(context);
    const { count, error } = await ctx.supabase.from("tv_apps").select("id", { count: "exact", head: true }).eq("image_path", data.path);
    if (error || count !== 0) return { ok: false };
    const result = await ctx.supabase.storage.from(TV_APP_IMAGE_BUCKET).remove([data.path]);
    if (!result.error) await logAdminAction(ctx, { action: "tv_app.image_discard", entity: "tv_app_image", entity_id: data.path });
    return { ok: !result.error };
  });
