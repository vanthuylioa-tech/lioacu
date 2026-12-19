/**
 * npm run media                 làm ảnh 3D và video cho sản phẩm còn thiếu
 * npm run media -- --force      làm lại tất cả
 * npm run media -- <slug> …     làm lại vài sản phẩm
 * npm run media -- --api <slug> …  máy thêm từ nhóm Telegram (có trong MySQL, không có trong catalog.json):
 *                               lấy dữ liệu qua API của web, cần CONTENT_API_URL và CONTENT_API_KEY trong .env.local
 *
 * Cần Chrome (đặt CHROME_PATH nếu cài chỗ khác). Kết quả: public/3d, public/videos, src/content/product-media.json.
 */
import fs from "node:fs";
import path from "node:path";
import { openPage } from "./browser.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const manifestPath = path.join(root, "src/content/product-media.json");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "src/content/catalog.json"), "utf8"));
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {};
const args = process.argv.slice(2);
const force = args.includes("--force");
const fromApi = args.includes("--api");
const only = args.filter((a) => !a.startsWith("--"));

/** Sản phẩm thêm qua API (kể cả đang ẩn), đọc từ web thật */
async function apiProducts(slugs) {
  if (!slugs.length) throw new Error("Thiếu slug: npm run media -- --api <slug>");
  if (!process.env.CONTENT_API_URL || !process.env.CONTENT_API_KEY) {
    throw new Error("Thiếu CONTENT_API_URL hoặc CONTENT_API_KEY trong .env.local");
  }
  return Promise.all(
    slugs.map(async (slug) => {
      const res = await fetch(`${process.env.CONTENT_API_URL}/api/content/products/${slug}`, {
        headers: { Authorization: `Bearer ${process.env.CONTENT_API_KEY}` },
      });
      const body = await res.json().catch(() => null);
      if (!body?.ok) throw new Error(`${slug}: ${body?.error ?? `HTTP ${res.status}`}`);
      return body.data;
    }),
  );
}

let todo;
if (fromApi) {
  todo = await apiProducts(only);
} else {
  const unknown = only.filter((slug) => !catalog.some((p) => p.slug === slug));
  if (unknown.length) throw new Error(`Không có sản phẩm: ${unknown.join(", ")} (máy từ Telegram thì thêm --api)`);
  todo = catalog.filter((p) => (only.length ? only.includes(p.slug) : force || !manifest[p.slug]));
}

for (const dir of ["3d", "videos"]) fs.mkdirSync(path.join(root, "public", dir), { recursive: true });
const saveTo = (dir) => (name, data) => fs.writeFileSync(path.join(root, "public", dir, path.basename(name)), data);
const writeManifest = () => {
  // Máy trong catalog.json theo thứ tự cũ, sau đó máy thêm từ Telegram
  const slugs = [...new Set([...catalog.map((p) => p.slug), ...Object.keys(manifest)])].filter((s) => manifest[s]);
  const lines = slugs.map((s) => `  ${JSON.stringify(s)}: ${JSON.stringify(manifest[s])}`);
  fs.writeFileSync(manifestPath, `{\n${lines.join(",\n")}\n}\n`);
};

const stills = await openPage("scripts/media/still.ts", { onSave: saveTo("3d") });
for (const p of todo) await stills.evaluate(`still(${JSON.stringify(p)}, { w: 1040, h: 760 })`);
await stills.close();

const films = await openPage("scripts/media/film.ts", { onSave: saveTo("videos") });
const date = new Date().toISOString().slice(0, 10);
for (const [i, p] of todo.entries()) {
  const { seconds } = await films.evaluate(`film(${JSON.stringify(p)})`);
  manifest[p.slug] = { seconds, date };
  writeManifest();
  const kb = Math.round(fs.statSync(path.join(root, "public/videos", `${p.slug}.mp4`)).size / 1024);
  console.log(`${i + 1}/${todo.length}  ${seconds}s  ${kb} KB  ${p.slug}`);
}
await films.close();
