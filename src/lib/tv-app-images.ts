export const TV_APP_IMAGE_BUCKET = "tv-app-images";
export const TV_APP_IMAGE_MAX_BYTES = 2 * 1024 * 1024;
export const TV_APP_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

export function validateAppImage(file: { type: string; size: number }): string | null {
  if (!TV_APP_IMAGE_TYPES.includes(file.type)) return "Selecione uma imagem PNG, JPG ou WebP.";
  if (file.size <= 0 || file.size > TV_APP_IMAGE_MAX_BYTES) return "A imagem deve ter até 2 MB e não pode estar vazia.";
  return null;
}

export function isAppImagePath(path: string): boolean {
  return /^apps\/[0-9a-f-]{36}\.(png|jpg|webp)$/.test(path);
}