import { describe, expect, it } from "vitest";
import { validateAppImage, isAppImagePath } from "@/lib/tv-app-images";

describe("app image validation", () => {
  it("accepts raster images up to 2 MB", () => {
    for (const type of ["image/png", "image/jpeg", "image/webp"]) {
      expect(validateAppImage({ type, size: 2 * 1024 * 1024 })).toBeNull();
    }
    expect(validateAppImage({ type: "image/png", size: 2 * 1024 * 1024 + 1 })).not.toBeNull();
    expect(validateAppImage({ type: "image/png", size: 0 })).not.toBeNull();
  });
  it("rejects executable and non-image formats", () => {
    expect(validateAppImage({ type: "image/svg+xml", size: 100 })).not.toBeNull();
    expect(validateAppImage({ type: "text/html", size: 100 })).not.toBeNull();
  });
  it("restricts paths to app image objects", () => {
    expect(isAppImagePath("apps/12345678-1234-1234-1234-123456789abc.png")).toBe(true);
    expect(isAppImagePath("../other/file.png")).toBe(false);
    expect(isAppImagePath("apps/file.svg")).toBe(false);
  });
});