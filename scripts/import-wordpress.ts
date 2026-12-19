/**
 * Nhập sản phẩm từ web WooCommerce cũ (lioacu.com) sang web mới.
 *
 *   npm run import:wp                 # lấy từ https://lioacu.com
 *   WP_URL=https://... npm run import:wp
 *
 * Chỉ đọc API công khai của WooCommerce (wc/store/v1), không cần mật khẩu, không sửa gì trên web cũ.
 * Kết quả:
 *   - src/content/catalog.json        danh sách sản phẩm (ghi đè)
 *   - public/images/san-pham/*.webp   ảnh đã nén, tải lại chỉ khi chưa có
 *   - in ra các sản phẩm cần xem lại bằng tay
 *
 * Web cũ không có SKU, thuộc tính hay số tồn kho: model, công suất, số pha và tình trạng máy
 * được đoán từ tên sản phẩm, danh mục và bảng "Thông tin sản phẩm" trong mô tả.
 * Mỗi sản phẩm cũ thành một sản phẩm mới giữ nguyên slug, nên link /san-pham/<slug>/ cũ vẫn đúng.
 */
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { HTMLElement, parse } from "node-html-parser";
import sharp from "sharp";
import type { ConditionId, ContentBlock, Product, ProductImage } from "../src/lib/types";

const WP_URL = (process.env.WP_URL || "https://lioacu.com").replace(/\/$/, "");
const ROOT = path.resolve(import.meta.dirname, "..");
const IMAGE_DIR = path.join(ROOT, "public/images/san-pham");
const OUT_FILE = path.join(ROOT, "src/content/catalog.json");
const UA = "Mozilla/5.0 (compatible; catalog-import)";

interface WpImage {
  id: number;
  src: string;
  alt: string;
}
interface WpProduct {
  id: number;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  prices: { price: string; regular_price: string; sale_price: string };
  images: WpImage[];
  categories: { slug: string }[];
  is_in_stock: boolean;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

async function fetchProducts() {
  const all: WpProduct[] = [];
  for (let page = 1; ; page++) {
    const batch = await getJson<WpProduct[]>(`${WP_URL}/wp-json/wc/store/v1/products?per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) return all;
  }
}

// ---------- làm sạch chữ ----------

const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu;

function decodeEntities(text: string) {
  return parse(`<p>${text}</p>`).textContent;
}

function clean(text: string) {
  return decodeEntities(text)
    .replace(EMOJI, "")
    .replace(/\$([^$]*)\$/g, (_, tex: string) => tex.replace(/\\times/g, "×").replace(/\\[a-z]+/g, ""))
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^[-–:·\s]+|[-–:\s]+$/g, "");
}

/** Giống cách middleware làm sạch slug cũ: bỏ emoji đã mã hoá, chỉ giữ a-z0-9- */
export function cleanSlug(slug: string) {
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {}
  return decoded
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---------- mô tả HTML → khối chữ ----------

/** Dòng giá trong mô tả sẽ sai ngay khi đổi giá trên trang quản trị, nên bỏ */
const PRICE_LINE = /^(giá|giá bán|giá thanh lý|giá ưu đãi)\b/i;

function toBlocks(html: string) {
  const blocks: ContentBlock[] = [];
  const specs = new Map<string, string>();
  const root = parse(html);

  const walk = (el: HTMLElement) => {
    for (const child of el.childNodes) {
      if (!(child instanceof HTMLElement)) continue;
      const node = child;
      const tag = node.tagName.toLowerCase();
      if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
        const text = clean(node.textContent);
        if (text) blocks.push({ type: "heading", text });
      } else if (tag === "p") {
        const text = clean(node.textContent);
        if (text && !PRICE_LINE.test(text)) blocks.push({ type: "paragraph", text });
      } else if (tag === "ul" || tag === "ol") {
        const items: string[] = [];
        for (const li of node.querySelectorAll("li")) {
          const text = clean(li.textContent);
          if (!text || PRICE_LINE.test(text)) continue;
          const m = text.match(/^([^:]{2,40}):\s*(.+)$/);
          if (m) specs.set(m[1].toLowerCase(), m[2]);
          items.push(text);
        }
        if (items.length) blocks.push({ type: "list", items });
      } else if (tag === "table") {
        const items: string[] = [];
        for (const tr of node.querySelectorAll("tr")) {
          const cells = tr.querySelectorAll("td,th").map((c) => clean(c.textContent)).filter(Boolean);
          if (cells.length === 2) specs.set(cells[0].toLowerCase().replace(/:$/, ""), cells[1]);
          if (cells.length && !PRICE_LINE.test(cells[0])) items.push(cells.join(": "));
        }
        if (items.length) blocks.push({ type: "list", items });
      } else if (["div", "article", "section", "span", "b", "strong"].includes(tag)) {
        walk(node);
      }
    }
  };
  walk(root);

  // Đoạn chữ rời nằm ngay trong <div> (không bọc <p>) thì lấy cả khối
  if (blocks.length === 0) {
    const text = clean(root.textContent);
    if (text) blocks.push({ type: "paragraph", text });
  }
  return { blocks, specs };
}

function spec(specs: Map<string, string>, ...keys: string[]) {
  for (const [label, value] of specs) if (keys.some((k) => label.startsWith(k))) return value;
  return null;
}

// ---------- đoán thông số từ tên ----------

const SERIES = ["DRII", "DRI", "DR3", "DR", "SH3", "SHI", "SH", "NL", "NM", "ST", "RULER"];

function parseKva(text: string) {
  const m = text.match(/(\d+(?:[.,]\d+)?)\s*-?\s*k\s*va/i);
  return m ? Number(m[1].replace(",", ".")) : null;
}

function guessCondition(name: string): ConditionId {
  const n = name.toLowerCase();
  if (/tồn kho|bày mẫu|bầy mẫu|trưng bày|xả kho/.test(n)) return "moi";
  if (/siêu lướt|lướt|99%|như mới/.test(n)) return "sieu-luot";
  return "loai-a";
}

function formatKva(kva: number) {
  return String(kva).replace(".", ",");
}

function toProduct(wp: WpProduct, images: ProductImage[]) {
  const title = clean(wp.name);
  const cats = wp.categories.map((c) => c.slug);
  const { blocks, specs } = toBlocks(wp.description);
  const issues: string[] = [];

  const isTransformer = /^biến áp/i.test(title);
  const brand = /standa/i.test(title) ? "Standa" : /ruler/i.test(title) ? "Ruler" : "LIOA";
  const series = SERIES.find((s) => new RegExp(`(^|[^A-Z])${s}([^A-Z]|$)`, "i").test(title)) ?? null;
  const phase: 1 | 3 =
    /3\s*pha/i.test(title) || isTransformer || cats.some((c) => c.includes("3-pha")) ? 3 : 1;

  const catKva = cats.map((c) => c.match(/-(\d+)(?:-(\d+))?kva$/)).find(Boolean);
  let kva =
    parseKva(title) ??
    parseKva(spec(specs, "công suất") ?? "") ??
    (catKva ? Number(catKva[2] ? `${catKva[1]}.${catKva[2]}` : catKva[1]) : null);
  if (kva == null) issues.push("không rõ công suất");
  if (kva != null && !Number.isFinite(kva)) kva = null;

  const inputText = spec(specs, "điện áp đầu vào", "điện áp vào", "dải điện áp") ?? title;
  const input = inputText.match(/(\d{2,3})\s*V?\s*[-–~]\s*(\d{3})\s*V/i);

  const kvaText = kva != null ? ` ${formatKva(kva)}kVA` : "";
  // "RULER" trùng tên hãng "Ruler" thì không lặp lại
  const seriesText = series && series.toLowerCase() !== brand.toLowerCase() ? ` ${series}` : "";
  // Ô "Model" trong mô tả cũ hay kèm chú thích: "DRII-15000 (Dải siêu rộng)", "Lioa 1 Pha SH – 15kVA"
  const specModel = clean((spec(specs, "model", "mã") ?? "").replace(/\(.*$/, "")).replace(/[.,;]+$/, "");
  const model =
    specModel && !/pha|lioa|standa/i.test(specModel) ? specModel : `${brand}${seriesText}${kvaText}`.trim();
  const kind = isTransformer ? "Biến áp" : "Ổn áp";
  const shortName = `${brand}${seriesText}${kvaText}`;
  const name = `${kind} ${brand}${phase === 3 ? " 3 pha" : ""}${seriesText}${kvaText}`;

  const price = Number(wp.prices.sale_price || wp.prices.price);
  const regular = Number(wp.prices.regular_price);
  if (!price) issues.push("không có giá");

  const weight = spec(specs, "trọng lượng", "khối lượng")?.match(/(\d+(?:[.,]\d+)?)\s*kg/i);
  const shortText = clean(parse(wp.short_description).textContent);
  const copper = /dây đồng/i.test(`${title} ${wp.description}`);

  const product: Product = {
    slug: cleanSlug(wp.slug),
    name,
    shortName,
    headline: title,
    model,
    brand,
    series: series && seriesText ? series : brand,
    categorySlug: isTransformer ? "bien-ap-ha-ap-3-pha" : phase === 3 ? "on-ap-3-pha-kho" : "on-ap-lioa-1-pha",
    phase,
    kva,
    inputMin: input ? Number(input[1]) : null,
    inputMax: input ? Number(input[2]) : null,
    output: spec(specs, "điện áp đầu ra", "điện áp ra"),
    winding: copper ? "Dây đồng" : null,
    dimensions: spec(specs, "kích thước")?.replace(/[.,;]+$/, "") ?? null,
    weightKg: weight ? Number(weight[1].replace(",", ".")) : null,
    highlights: [input && `${input[1]}–${input[2]}V`, copper && "Dây đồng"].filter((x): x is string => !!x),
    suitableFor: [],
    description: shortText.length > 500 ? `${shortText.slice(0, 497).replace(/\s\S*$/, "")}…` : shortText,
    body: blocks,
    videos: [],
    model3d: null,
    spinFrames: [],
    interiorImages: [],
    variants: [
      {
        sku: `SP${wp.id}`,
        condition: guessCondition(title),
        price,
        compareAtPrice: regular > price ? regular : null,
        stock: wp.is_in_stock ? null : 0,
        clearance: /thanh lý|xả kho/i.test(title),
        storeStock: [],
        images,
        inspection: [],
      },
    ],
  };
  return { product, issues };
}

// ---------- ảnh ----------

async function exists(file: string) {
  return stat(file).then(
    () => true,
    () => false,
  );
}

async function saveImage(image: WpImage, slug: string, alt: string): Promise<ProductImage> {
  const file = `${slug.slice(0, 60).replace(/-+$/, "")}-${image.id}.webp`;
  const target = path.join(IMAGE_DIR, file);
  if (!(await exists(target))) {
    const res = await fetch(image.src, { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`${image.src}: HTTP ${res.status}`);
    const input = Buffer.from(await res.arrayBuffer());
    await sharp(input)
      .rotate()
      .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(target);
  }
  return { src: `/images/san-pham/${file}`, alt: clean(image.alt) || alt };
}

async function main() {
  await mkdir(IMAGE_DIR, { recursive: true });
  const wpProducts = await fetchProducts();
  console.log(`Lấy được ${wpProducts.length} sản phẩm từ ${WP_URL}`);

  const products: Product[] = [];
  const review: string[] = [];
  for (const wp of wpProducts) {
    const slug = cleanSlug(wp.slug);
    const alt = clean(wp.name);
    const images: ProductImage[] = [];
    for (const image of wp.images) images.push(await saveImage(image, slug, alt));
    const { product, issues } = toProduct(wp, images);
    if (images.length === 0) issues.push("không có ảnh");
    if (issues.length) review.push(`  ${slug}: ${issues.join(", ")}`);
    products.push(product);
  }

  const slugs = new Set<string>();
  for (const p of products) {
    if (slugs.has(p.slug)) throw new Error(`Trùng slug sau khi làm sạch: ${p.slug}`);
    slugs.add(p.slug);
  }

  // Mới nhất lên đầu, giống thứ tự trên web cũ
  await writeFile(OUT_FILE, `${JSON.stringify(products, null, 1)}\n`);
  console.log(`Đã ghi ${products.length} sản phẩm vào ${path.relative(ROOT, OUT_FILE)}`);
  if (review.length) console.log(`Cần xem lại:\n${review.join("\n")}`);
}

if (process.argv[1] === import.meta.filename) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
