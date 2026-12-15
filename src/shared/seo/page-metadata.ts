import type { Metadata } from "next";
import { SITE } from "@/shared/config/site";

/** Añade la marca al título salvo que ya la lleve, como en las fichas "Válvula de compuerta FUNDIGSAC…". */
export function withBrand(title: string) {
  return title.includes(SITE.name) ? title : `${title} | ${SITE.name}`;
}

export type ShareImage = { url: string; width: number; height: number; alt: string };

const SHARE_IMAGE: ShareImage = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: SITE.name };

/**
 * Título, descripción y URL canónica de una página pública. Open Graph repite los mismos datos porque definir `openGraph`
 * aquí reemplaza el bloque del layout, y por la misma razón la imagen se declara de nuevo. `image`: imagen propia de la
 * página (fichas de producto); si falta, se usa la genérica del sitio.
 */
export function pageMetadata({ title, description, path, image = SHARE_IMAGE }: { title: string; description: string; path: string; image?: ShareImage }): Metadata {
  const full = withBrand(title);
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "es_PE", siteName: SITE.name, title: full, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title: full, description, images: [image.url] },
  };
}
