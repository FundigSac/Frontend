// Genera public/og/<slug>.jpg: la foto real de cada producto, sin retoques, centrada en un lienzo blanco de 1200×630 con el logotipo.
// Casi todas las fotos del catálogo miden menos de 600 px; con ese tamaño las redes y buscadores no muestran vista previa grande.
// Los archivos se versionan. Volver a ejecutar al agregar un producto o cambiar su foto.
// Uso: node scripts/build-product-share-images.mjs
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { createViteServer } from "vitest/node";

const root = path.resolve(import.meta.dirname, "..");
// El registro es TypeScript con alias "@/": se carga con el Vite que ya trae vitest.
const vite = await createViteServer({ root, configFile: path.join(root, "vitest.config.ts"), server: { middlewareMode: true, hmr: false }, appType: "custom", logLevel: "error" });
const { PRODUCTS } = await vite.ssrLoadModule("/src/modules/catalog/registry.tsx");
await vite.close();

const publicDir = path.join(root, "public");
const outDir = path.join(publicDir, "og");
const WIDTH = 1200;
const HEIGHT = 630;
const LOGO_WIDTH = 260;
const PHOTO = { width: 1000, height: 460, top: 135 };
/** Una foto de 200 px estirada a todo el lienzo se ve borrosa: se amplía como máximo esto. */
const MAX_SCALE = 2;

await mkdir(outDir, { recursive: true });
const logo = await sharp(path.join(publicDir, "brand/fundigsac.svg"), { density: 200 }).resize({ width: LOGO_WIDTH }).png().toBuffer();

let made = 0;
for (const product of PRODUCTS) {
  if (!product.image) throw new Error(`Sin foto: ${product.slug}`);
  const file = path.join(publicDir, product.image);
  const { width, height } = await sharp(file).metadata();
  const scale = Math.min(PHOTO.width / width, PHOTO.height / height, MAX_SCALE);
  const photo = await sharp(file)
    .resize({ width: Math.round(width * scale), height: Math.round(height * scale), fit: "inside", kernel: "lanczos3" })
    .flatten({ background: "#ffffff" })
    .toBuffer({ resolveWithObject: true });
  await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: "#ffffff" } })
    .composite([
      { input: logo, left: Math.round((WIDTH - LOGO_WIDTH) / 2), top: 38 },
      { input: photo.data, left: Math.round((WIDTH - photo.info.width) / 2), top: PHOTO.top + Math.round((PHOTO.height - photo.info.height) / 2) },
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(path.join(outDir, `${product.slug}.jpg`));
  made++;
}
console.log(`Imágenes para compartir: ${made}.`);
