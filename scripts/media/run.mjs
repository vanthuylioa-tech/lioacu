/**
 * npm run media                 làm ảnh 3D và video cho sản phẩm còn thiếu
 * npm run media -- --force      làm lại tất cả
 * npm run media -- <slug> …     làm lại vài sản phẩm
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
const only = args.filter((a) => !a.startsWith("--"));
const unknown = only.filter((slug) => !catalog.some((p) => p.slug === slug));
if (unknown.length) throw new Error(`Không có sản phẩm: ${unknown.join(", ")}`);
const todo = catalog.filter((p) => (only.length ? only.includes(p.slug) : force || !manifest[p.slug]));

for (const dir of ["3d", "videos"]) fs.mkdirSync(path.join(root, "public", dir), { recursive: true });
const saveTo = (dir) => (name, data) => fs.writeFileSync(path.join(root, "public", dir, path.basename(name)), data);
const writeManifest = () => {
  const lines = catalog.filter((p) => manifest[p.slug]).map((p) => `  ${JSON.stringify(p.slug)}: ${JSON.stringify(manifest[p.slug])}`);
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
