import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { productImageUrls, productShareImage } from "@/modules/catalog/product-images";
import { PRODUCTS } from "@/modules/catalog/registry";
import { SITE } from "@/shared/config/site";

const publicFile = (url: string) => path.resolve(import.meta.dirname, "../../../public", `.${url}`);

describe("imágenes de producto para buscadores", () => {
  it("cada ficha declara al menos una foto, sin repetir, y el original existe", () => {
    for (const p of PRODUCTS) {
      const urls = productImageUrls(p);
      expect(urls.length, p.slug).toBeGreaterThan(0);
      expect(new Set(urls).size, p.slug).toBe(urls.length);
      for (const url of urls) {
        expect(url, p.slug).toMatch(/-w1920\.webp$/);
        // Las variantes se generan en el build; en el repositorio está el original, que puede tener otra extensión.
        const original = url.slice(SITE.url.length).replace(/-w1920\.webp$/, "");
        expect([".webp", ".jpg", ".png"].some((ext) => existsSync(publicFile(original + ext))), url).toBe(true);
      }
    }
  });

  it("la ficha FUNDIGSAC publica toda su galería, con la foto del logotipo primero", () => {
    const urls = productImageUrls({ slug: "valvula-compuerta-fundigsac", name: "", image: "/media/valvula-fundigsac/f-02.webp" });
    expect(urls).toHaveLength(5);
    expect(urls[0]).toBe(`${SITE.url}/media/valvula-fundigsac/f-07-w1920.webp`);
  });

  it("cada ficha tiene su propia imagen para compartir", () => {
    for (const p of PRODUCTS) expect(existsSync(publicFile(productShareImage(p).url)), p.slug).toBe(true);
  });
});
