import type { MetadataRoute } from "next";
import { productImageUrls } from "@/modules/catalog/product-images";
import { CATEGORIES, PRODUCTS } from "@/modules/catalog/registry";
import { SITE } from "@/shared/config/site";
import { SITE_INDEXABLE } from "@/shared/config/env";

const STATIC = ["/", "/industrias", "/industrias/agricultura", "/industrias/saneamiento", "/industrias/mineria", "/productos", "/nosotros", "/contacto", "/cotizar", "/reclamaciones", "/terminos", "/mapa-del-sitio", "/privacidad", "/cookies", "/eliminar-cuenta"];

export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITE_INDEXABLE) return [];
  const paths = [
    ...STATIC,
    ...CATEGORIES.map((c) => `/productos/${c.slug}`),
  ];
  return [
    ...paths.map((path) => ({ url: `${SITE.url}${path}` })),
    // Solo páginas indexables: las pantallas de referencia llevan noindex. Cada ficha declara sus fotos para Google Imágenes.
    ...PRODUCTS.filter((p) => p.indexable !== false).map((p) => ({ url: `${SITE.url}/productos/${p.category}/${p.slug}`, images: productImageUrls(p) })),
  ];
}
