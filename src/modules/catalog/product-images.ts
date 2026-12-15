import imageLoader from "@/shared/media/image-loader";
import { SITE } from "@/shared/config/site";
import type { ShareImage } from "@/shared/seo/page-metadata";
import { BASE_THUMBS, EXTENDED_THUMBS, FUNDIGSAC_THUMBS } from "./gate-valve-photos";
import type { ProductEntry } from "./registry";

type ProductRef = Pick<ProductEntry, "slug" | "name" | "image">;

const GALLERIES: Record<string, readonly { dir: string; src: string }[]> = {
  "valvula-compuerta": BASE_THUMBS,
  "valvula-compuerta-fundigsac": FUNDIGSAC_THUMBS,
  "valvula-compuerta-fundigsac-garantia-extendida": EXTENDED_THUMBS,
};

/**
 * URL absolutas de las fotos que muestra la ficha, la principal primero. Es la misma variante que next/image escribe en
 * `src`: si el sitemap y el JSON-LD apuntaran al original, Google vería dos URL para una misma foto.
 */
export function productImageUrls({ slug, image }: ProductRef): string[] {
  const photos = GALLERIES[slug]?.map((p) => p.dir + p.src) ?? (image ? [image] : []);
  return photos.map((src) => `${SITE.url}${imageLoader({ src, width: 1920 })}`);
}

/** Imagen de 1200×630 de la ficha para buscadores y redes (scripts/build-product-share-images.mjs). */
export function productShareImage({ slug, name }: ProductRef): ShareImage {
  return { url: `/og/${slug}.jpg`, width: 1200, height: 630, alt: name };
}
