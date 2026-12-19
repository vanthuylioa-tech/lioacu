/**
 * npm run media                 làm ảnh 3D và video cho sản phẩm còn thiếu
 * npm run media -- --force      làm lại tất cả
 * npm run media -- <slug> …     làm lại vài sản phẩm
 * npm run media -- --api <slug> …  máy thêm từ nhóm Telegram (chỉ có trong MySQL): đọc máy và hồ sơ 3D
 *                               qua API của web, dựng xong tải ảnh 3D + video lên web và lưu vào MySQL.
 *                               Không ghi gì vào git. Cần CONTENT_API_URL và CONTENT_API_KEY trong .env.local
 * npm run media -- --api --preview <slug>  chỉ dựng ảnh 3D vào thư mục tạm để so với ảnh gốc, không tải lên
 *
 * Cần Chrome (đặt CHROME_PATH nếu cài chỗ khác). Hồ sơ 3D (look) luôn đọc từ MySQL qua API.
 * Máy trong catalog.json: public/3d, public/videos, src/content/product-media.json.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { openPage } from "./browser.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const manifestPath = path.join(root, "src/content/product-media.json");
const catalog = JSON.parse(fs.readFileSync(path.join(root, "src/content/catalog.json"), "utf8"));
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : {};
const args = process.argv.slice(2);
const force = args.includes("--force");
const fromApi = args.includes("--api");
const preview = fromApi && args.includes("--preview");
const only = args.filter((a) => !a.startsWith("--"));

/** Sản phẩm thêm qua API (kể cả đang ẩn), đọc từ web thật */
const api = async (pathname, init = {}) => {
  const res = await fetch(`${process.env.CONTENT_API_URL}${pathname}`, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.CONTENT_API_KEY}`, ...init.headers },
  });
  const body = await res.json().catch(() => null);
  if (!body?.ok) {
    const detail = body?.fieldErrors ? ` ${JSON.stringify(body.fieldErrors)}` : "";
    throw new Error(`${pathname}: ${body?.error ?? `HTTP ${res.status}`}${detail}`);
  }
  return body.data;
};

async function apiProducts(slugs) {
  if (!slugs.length) throw new Error("Thiếu slug: npm run media -- --api <slug>");
  if (!process.env.CONTENT_API_URL || !process.env.CONTENT_API_KEY) {
    throw new Error("Thiếu CONTENT_API_URL hoặc CONTENT_API_KEY trong .env.local");
  }
  return Promise.all(slugs.map((slug) => api(`/api/content/products/${slug}`)));
}

/** Tải một file đã dựng lên thư mục ảnh của web, trả về đường dẫn /media/… */
async function upload(file) {
  const name = path.basename(file);
  const data = await api(`/api/content/media?name=${encodeURIComponent(name)}`, {
    method: "PUT",
    body: fs.readFileSync(file),
    headers: { "Content-Type": "application/octet-stream" },
  });
  return data.url;
}

let todo;
if (fromApi) {
  todo = await apiProducts(only);
} else {
  const unknown = only.filter((slug) => !catalog.some((p) => p.slug === slug));
  if (unknown.length) throw new Error(`Không có sản phẩm: ${unknown.join(", ")} (máy từ Telegram thì thêm --api)`);
  const slugs = catalog.filter((p) => (only.length ? only.includes(p.slug) : force || !manifest[p.slug])).map((p) => p.slug);
  todo = slugs.length ? await apiProducts(slugs) : [];
}

// Máy từ Telegram: dựng vào thư mục tạm rồi tải lên web; máy trong catalog: vào public/
const outDir = fromApi ? fs.mkdtempSync(path.join(os.tmpdir(), "lioa-media-")) : path.join(root, "public");
for (const dir of ["3d", "videos"]) fs.mkdirSync(path.join(outDir, dir), { recursive: true });
const saveTo = (dir) => (name, data) => fs.writeFileSync(path.join(outDir, dir, path.basename(name)), data);
const writeManifest = () => {
  const slugs = catalog.map((p) => p.slug).filter((s) => manifest[s]);
  const lines = slugs.map((s) => `  ${JSON.stringify(s)}: ${JSON.stringify(manifest[s])}`);
  fs.writeFileSync(manifestPath, `{\n${lines.join(",\n")}\n}\n`);
};

const stills = await openPage("scripts/media/still.ts", { onSave: saveTo("3d") });
for (const p of todo) await stills.evaluate(`still(${JSON.stringify(p)}, { w: 1040, h: 760 })`);
await stills.close();
if (preview) {
  for (const p of todo) console.log(path.join(outDir, "3d", `${p.slug}.webp`));
  process.exit(0);
}

const films = await openPage("scripts/media/film.ts", { onSave: saveTo("videos") });
const date = new Date().toISOString().slice(0, 10);
for (const [i, p] of todo.entries()) {
  const { seconds } = await films.evaluate(`film(${JSON.stringify(p)})`);
  const mp4 = path.join(outDir, "videos", `${p.slug}.mp4`);
  const kb = Math.round(fs.statSync(mp4).size / 1024);
  if (fromApi) {
    const [stillImage, src, poster] = await Promise.all(
      [path.join(outDir, "3d", `${p.slug}.webp`), mp4, path.join(outDir, "videos", `${p.slug}.webp`)].map(upload),
    );
    await api(`/api/content/products/${p.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stillImage, introVideo: { src, poster, seconds } }),
    });
    console.log(`${i + 1}/${todo.length}  ${seconds}s  ${kb} KB  ${p.slug}\n     3D: ${stillImage}\n     video: ${src}\n     ảnh bìa: ${poster}`);
  } else {
    manifest[p.slug] = { seconds, date };
    writeManifest();
    console.log(`${i + 1}/${todo.length}  ${seconds}s  ${kb} KB  ${p.slug}`);
  }
}
await films.close();
if (fromApi) fs.rmSync(outDir, { recursive: true, force: true });
