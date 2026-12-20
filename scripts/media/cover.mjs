/**
 * Rà và làm nét ảnh đại diện (ảnh đầu tiên của từng loại máy) trên web.
 *
 *   npm run anh-net -- --check                 # liệt kê ảnh nhỏ, ảnh phủ mờ; không sửa gì
 *   npm run anh-net -- --preview <thư mục> [slug …]   # dựng thử, ghép trước | sau để xem; không tải lên
 *   npm run anh-net -- <slug> [<slug> …]       # làm nét rồi thay trên web
 *   npm run anh-net -- --all                   # làm cho mọi máy đang hiện có ảnh chưa đạt
 *   npm run anh-net -- --undo [slug …]         # trả lại ảnh cũ (file cũ vẫn còn trên web)
 *
 * Máy nằm lệch, nghiêng hoặc bị khung web cắt mất nắp, chân: thêm --khung <file.json>, ghi khung ôm sát máy
 * theo phần trăm ảnh {"<SKU>": [trái, trên, phải, dưới]}, thêm số thứ năm nếu muốn tự đặt độ xoay
 * (dương là xoay theo chiều kim đồng hồ). Máy được đưa vào giữa, xoay thẳng, chừa lề đủ cho mọi khung trên web.
 *
 * Chỉ phóng to, làm nét và lọc lớp mờ từ chính ảnh thật, không dùng AI vẽ thêm: số model, tem, đồng hồ
 * giữ đúng như máy. Ảnh cũ và ảnh mới ghi ở .data/anh-net.jsonl.
 */
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

// Khung ảnh lớn nhất trên trang sản phẩm là 620x496, màn hình nét gấp đôi
const FRAME = { width: 1240, height: 992 };
const MAX_SIDE = 2400; // quá cỡ này thì web nén lại lần nữa
const MAX_ZOOM = 2.2; // phóng hơn nữa cũng không thêm chi tiết
// Ảnh đã canh: tỉ lệ 10:9 để khung vuông (điện thoại) lẫn 4:3 (máy tính) đều không cắt vào máy
const CANVAS = { width: 1333, height: 1200 };
const FILL = { width: 0.89, height: 0.85 }; // máy chiếm tối đa chừng này khung
const HAZE = 30; // điểm tối nhất của ảnh mà vẫn sáng hơn mức này là ảnh bị phủ mờ
const DONE = /\/net-[^/]+\.webp$/; // tên file tải lên bắt đầu bằng net-: đã làm rồi, không làm chồng lần nữa
const LOG = path.resolve(import.meta.dirname, "../../.data/anh-net.jsonl");

const base = process.env.CONTENT_API_URL;
const auth = { Authorization: `Bearer ${process.env.CONTENT_API_KEY}` };

async function api(pathname, init = {}) {
  const res = await fetch(base + pathname, { ...init, headers: { ...auth, ...init.headers }, duplex: "half" });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.ok) throw new Error(`${pathname}: HTTP ${res.status} ${JSON.stringify(body)?.slice(0, 300)}`);
  return body.data;
}

async function download(src) {
  const res = await fetch(base + src);
  if (!res.ok) throw new Error(`${src}: HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function publishedSlugs() {
  const xml = await (await fetch(`${base}/sitemap.xml`)).text();
  return [...new Set([...xml.matchAll(/\/san-pham\/([^<]+)/g)].map((m) => m[1]))];
}

/** Ô đóng dấu cũ chìa ra ngoài làm ảnh thừa dải trong suốt ở mép phải: cắt bỏ, không thì thành vạch đen */
async function trimClear(buffer) {
  const { data, info } = await sharp(buffer).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  const solid = (x) => {
    let n = 0;
    for (let y = 0; y < info.height; y++) if (data[y * info.width + x] > 250) n++;
    return n > info.height * 0.9;
  };
  let width = info.width;
  while (width > 1 && !solid(width - 1)) width--;
  if (width === info.width || width < info.width * 0.9) return buffer;
  return sharp(buffer).extract({ left: 0, top: 0, width, height: info.height }).png().toBuffer();
}

async function inspect(buffer) {
  const { width, height } = await sharp(buffer).metadata();
  const { data } = await sharp(buffer).resize(300, 300, { fit: "cover" }).removeAlpha().greyscale().raw().toBuffer({ resolveWithObject: true });
  const sorted = Uint8Array.from(data).sort();
  const black = sorted[Math.floor(sorted.length * 0.01)];
  const white = sorted[Math.floor(sorted.length * 0.99)];
  // Ảnh lấp đầy khung (object-cover) phải phóng bao nhiêu lần
  const zoom = Math.max(FRAME.width / width, FRAME.height / height);
  return { width, height, black, white, zoom, hazy: black >= HAZE, small: zoom > 1.15 };
}

/** Trừ lớp mờ: kéo điểm tối nhất về gần đen, điểm sáng nhất về gần trắng */
async function clearHaze(buffer, info) {
  if (!info.hazy) return sharp(buffer).removeAlpha().png().toBuffer();
  const gain = Math.min(1.7, 246 / (info.white - info.black * 0.9));
  return sharp(buffer).removeAlpha().linear(gain, -info.black * 0.9 * gain).png().toBuffer();
}

const finish = (image, scale) =>
  image
    .sharpen({ sigma: 0.8 + 0.4 * scale, m1: 0.6, m2: 2.2, x1: 2, y2: 12, y3: 16 })
    .webp({ quality: 88 })
    .toBuffer();

async function enhance(buffer, info, frame) {
  const clean = await clearHaze(buffer, info);
  if (frame) return recenter(clean, info, frame);
  const scale = Math.max(1, Math.min(info.zoom, MAX_ZOOM, MAX_SIDE / info.width, MAX_SIDE / info.height));
  return finish(sharp(clean).resize({ width: Math.floor(info.width * scale), kernel: "lanczos3" }), scale);
}

/** Độ nghiêng của máy (độ, dương là nghiêng theo chiều kim đồng hồ), đo từ các cạnh ngang và dọc của vỏ máy */
async function measureRoll(buffer, box) {
  const { data, info } = await sharp(buffer).extract(box).resize({ width: 700 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;
  const STEP = 0.25;
  const LIMIT = 10;
  const bins = { flat: new Float64Array((2 * LIMIT) / STEP + 1), upright: new Float64Array((2 * LIMIT) / STEP + 1) };
  const at = (x, y) => data[(y * w + x) * c + 1];
  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      const i = (y * w + x) * c;
      if (data[i] > 190 && data[i + 1] < 90 && data[i + 2] < 90) continue; // chữ đỏ đóng dấu luôn nằm ngang
      const gx = at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1);
      const gy = at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1);
      const strength = Math.hypot(gx, gy);
      if (strength < 80) continue;
      const flat = Math.abs(gy) > Math.abs(gx);
      const angle = (Math.atan(flat ? -gx / gy : gy / gx) * 180) / Math.PI;
      // Đúng 0 độ là viền ô đóng dấu, bỏ
      if (Math.abs(angle) > LIMIT || Math.abs(angle) < 0.2) continue;
      bins[flat ? "flat" : "upright"][Math.round((angle + LIMIT) / STEP)] += strength;
    }
  }
  const peak = (b) => {
    let best = 0;
    let top = -1;
    for (let i = 3; i < b.length - 3; i++) {
      const sum = b[i - 3] + b[i - 2] * 2 + b[i - 1] * 3 + b[i] * 4 + b[i + 1] * 3 + b[i + 2] * 2 + b[i + 3];
      if (sum > top) [top, best] = [sum, i * STEP - LIMIT];
    }
    return best;
  };
  const median = (b) => {
    let half = b.reduce((s, v) => s + v, 0) / 2;
    return b.findIndex((v) => (half -= v) <= 0) * STEP - LIMIT;
  };
  const flat = peak(bins.flat);
  const upright = median(bins.upright);
  // Cạnh ngang và dọc lệch cùng chiều mới là máy nghiêng; khác chiều là do góc chụp, xoay sẽ xấu thêm
  if (Math.sign(flat) !== Math.sign(upright)) return 0;
  const roll = (flat + upright) / 2;
  return Math.abs(roll) < 0.8 ? 0 : Math.max(-6, Math.min(6, roll));
}

/** Đưa máy vào giữa khung 10:9. Chỗ ảnh gốc không đủ rộng thì nối tiếp nền bằng chính ảnh đó, làm nhoè. */
async function recenter(buffer, info, [x0, y0, x1, y1, turn]) {
  const { width: w, height: h } = info;
  const box = {
    left: Math.round((x0 / 100) * w),
    top: Math.round((y0 / 100) * h),
    width: Math.round(((x1 - x0) / 100) * w),
    height: Math.round(((y1 - y0) / 100) * h),
  };
  const rotate = turn ?? -(await measureRoll(buffer, box));
  const ratio = CANVAS.width / CANVAS.height;
  const winH = Math.round(Math.max(box.height / FILL.height, box.width / FILL.width / ratio));
  const winW = Math.round(winH * ratio);

  const pad = Math.ceil(Math.max(winW, winH) * 0.75);
  const margin = { top: pad, bottom: pad, left: pad, right: pad };
  // Nhoè mạnh và bớt màu để không thấy vệt chữ đóng dấu hay bóng máy; làm trên ảnh thu nhỏ cho nhanh
  const mirrored = await sharp(buffer).extend({ ...margin, extendWith: "mirror" }).png().toBuffer();
  const tiny = await sharp(mirrored).resize({ width: 240 }).modulate({ saturation: 0.55 }).blur(9).png().toBuffer();
  const soft = await sharp(tiny).resize({ width: w + 2 * pad, height: h + 2 * pad, fit: "fill", kernel: "cubic" }).png().toBuffer();
  // Mép ảnh thật tan dần vào nền nhoè, không để lộ đường ghép
  const feather = Math.max(4, Math.round(winW / 90));
  const mask = await sharp({ create: { width: w - 2 * feather, height: h - 2 * feather, channels: 3, background: "#fff" } })
    .extend({ top: feather, bottom: feather, left: feather, right: feather, background: "#000" })
    .blur(feather / 2)
    .extractChannel(0)
    .raw()
    .toBuffer();
  const photo = await sharp(buffer).joinChannel(mask, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
  let wide = await sharp(soft).composite([{ input: photo, left: pad, top: pad }]).removeAlpha().png().toBuffer();

  // Xoay quanh tâm ảnh rồi tính lại tâm máy
  const rad = (rotate * Math.PI) / 180;
  const dx = box.left + box.width / 2 - w / 2;
  const dy = box.top + box.height / 2 - h / 2;
  if (rotate) wide = await sharp(wide).rotate(rotate, { background: "#888" }).png().toBuffer();
  const size = await sharp(wide).metadata();
  const cx = size.width / 2 + dx * Math.cos(rad) - dy * Math.sin(rad);
  const cy = size.height / 2 + dx * Math.sin(rad) + dy * Math.cos(rad);
  const scale = CANVAS.width / winW;
  const cut = sharp(wide)
    .extract({ left: Math.round(cx - winW / 2), top: Math.round(cy - winH / 2), width: winW, height: winH })
    .resize({ ...CANVAS, kernel: "lanczos3" });
  const out = await finish(sharp(await cut.png().toBuffer()), Math.max(1, scale));
  return Object.assign(out, { note: `xoay ${rotate.toFixed(1)}°, phóng ${scale.toFixed(2)}` });
}

async function preview(dir, sku, before, after) {
  const size = { width: 620, height: 496, fit: "cover" };
  const pair = await Promise.all([before, after].map((b) => sharp(b).resize(size).toBuffer()));
  await sharp({ create: { width: 1250, height: 496, channels: 3, background: "#fff" } })
    .composite([{ input: pair[0], left: 0, top: 0 }, { input: pair[1], left: 630, top: 0 }])
    .jpeg({ quality: 92 })
    .toFile(path.join(dir, `${sku}.jpg`));
}

async function replaceCover(product, variant, buffer) {
  const name = `net-${product.slug.slice(0, 50).replace(/-+$/, "")}.webp`;
  const { url } = await api(`/api/content/media?name=${encodeURIComponent(name)}`, { method: "PUT", body: buffer });
  // Đọc lại ngay trước khi ghi để không đè mất ảnh chủ shop vừa thêm
  const fresh = (await api(`/api/content/products/${product.slug}`)).variants.find((v) => v.sku === variant.sku);
  if (fresh?.images[0]?.src !== variant.images[0].src) throw new Error("ảnh đại diện vừa bị đổi, bỏ qua");
  const entry = { slug: product.slug, sku: variant.sku, from: variant.images[0].src, to: url, at: new Date().toISOString() };
  await mkdir(path.dirname(LOG), { recursive: true });
  await appendFile(LOG, JSON.stringify(entry) + "\n");
  await saveImages(product.slug, variant.sku, [{ ...fresh.images[0], src: url }, ...fresh.images.slice(1)]);
  const saved = (await api(`/api/content/products/${product.slug}`)).variants.find((v) => v.sku === variant.sku);
  if (saved.images[0].src !== url) throw new Error("đã gửi nhưng web chưa đổi ảnh");
}

const saveImages = (slug, sku, images) =>
  api(`/api/content/products/${slug}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ variantImages: { [sku]: images.map(({ src, alt }) => ({ src, alt })) } }),
  });

async function readLog() {
  const text = await readFile(LOG, "utf8").catch(() => "");
  return text.split("\n").filter(Boolean).map((l) => JSON.parse(l));
}

async function undo(slugs) {
  const entries = await readLog();
  for (const e of entries.reverse()) {
    if (slugs.length && !slugs.includes(e.slug)) continue;
    const images = (await api(`/api/content/products/${e.slug}`)).variants.find((v) => v.sku === e.sku)?.images ?? [];
    if (images[0]?.src !== e.to) continue;
    await saveImages(e.slug, e.sku, [{ ...images[0], src: e.from }, ...images.slice(1)]);
    console.log("đã trả lại", e.sku, e.slug);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const take = (flag) => args.includes(flag) && !!args.splice(args.indexOf(flag), 1);
  if (!base || !process.env.CONTENT_API_KEY) throw new Error("Thiếu CONTENT_API_URL hoặc CONTENT_API_KEY trong .env.local");
  if (take("--undo")) return undo(args);
  const check = take("--check");
  const all = take("--all");
  const at = args.indexOf("--preview");
  const dir = at >= 0 ? path.resolve(args.splice(at, 2)[1] ?? ".") : null;
  const k = args.indexOf("--khung");
  const frames = k >= 0 ? JSON.parse(await readFile(args.splice(k, 2)[1], "utf8")) : {};
  if (dir) await mkdir(dir, { recursive: true });
  // Ảnh làm trước khi có tên net- thì nhận ra qua nhật ký
  const made = new Set((await readLog()).map((e) => e.to));
  const unknown = args.find((a) => a.startsWith("--"));
  if (unknown) throw new Error(`Không có tuỳ chọn ${unknown}`);
  if (!args.length && !check && !all && !dir) throw new Error("Thiếu slug, hoặc dùng --check, --preview, --all");
  const slugs = args.length ? args : await publishedSlugs();

  const count = { ok: 0, fixed: 0, failed: 0 };
  const queue = [...slugs];
  const work = async () => {
    for (let slug; (slug = queue.shift()); ) {
      try {
        const product = await api(`/api/content/products/${slug}`);
        for (const variant of product.variants) {
          const cover = variant.images[0];
          if (!cover) {
            console.log("CHƯA CÓ ẢNH", variant.sku, slug);
            continue;
          }
          const before = await trimClear(await download(cover.src));
          const info = await inspect(before);
          const tag = `${variant.sku} ${info.width}x${info.height}${info.hazy ? " PHỦ MỜ" : ""}${info.small ? " NHỎ" : ""} ${slug}`;
          const frame = frames[variant.sku];
          if (DONE.test(cover.src) || made.has(cover.src) || (!frame && !info.hazy && !info.small)) {
            count.ok++;
            continue;
          }
          let notes = "";
          if (!check) {
            const after = await enhance(before, info, frame);
            if (after.note) notes = ` · ${after.note}`;
            if (dir) await preview(dir, variant.sku, before, after);
            else await replaceCover(product, variant, after);
          }
          count.fixed++;
          console.log(check ? "cần sửa" : dir ? "dựng thử" : "đã thay", tag + notes);
        }
      } catch (error) {
        count.failed++;
        console.error("LỖI", slug, error.message);
      }
    }
  };
  // 3 máy một lúc: đủ nhanh mà không dồn web
  await Promise.all([work(), work(), work()]);
  console.log(`Đạt sẵn ${count.ok}, ${check ? "cần sửa" : dir ? "dựng thử" : "đã thay"} ${count.fixed}, lỗi ${count.failed}`);
  if (count.failed) process.exitCode = 1;
}

await main();
