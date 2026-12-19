import looks from "@/content/machine-looks.json";
import type { Product } from "@/lib/types";
import type { Look, Machine, Size } from "./types";

/**
 * Ngoại hình từng máy, ghi lại theo ảnh thật của sản phẩm: màu vỏ, mặt máy, đồng hồ, át, tay cầm, bánh xe.
 * Máy thêm từ nhóm Telegram giữ hồ sơ trong MySQL (product.look), ưu tiên hơn file này.
 * Sản phẩm chưa có hồ sơ thì dùng `guessLook` theo số pha và công suất.
 */
const table: Record<string, Look | undefined> = looks as Record<string, Look>;

/**
 * Số đo trên web cũ ghi đủ kiểu: "652 x 312 x 510 mm", "45 × 60 × 80 cm", "560x650x830mm (RxDxC)".
 * Mặc định là dài x rộng x cao, cạnh ngắn quay ra trước; máy nằm thì cạnh dài quay ra trước.
 */
export function parseSize(text: string | null, look: Pick<Look, "shape" | "order">): Size | null {
  if (!text) return null;
  const n = text.match(/\d+(?:[.,]\d+)?/g)?.slice(0, 3).map((x) => Number(x.replace(",", ".")));
  if (n?.length !== 3 || n.some((x) => !(x > 0))) return null;
  const unit = /\bcm\b|\dcm/i.test(text) ? 10 : 1;
  const [a, b, h] = n.map((x) => x * unit);
  if (/R\s*x\s*[DS]\s*x\s*C/i.test(text) || look.order === "wdh") return { w: a, d: b, h };
  const [short, long] = a < b ? [a, b] : [b, a];
  return look.shape === "wide" ? { w: long, d: short, h } : { w: short, d: long, h };
}

type ProductInfo = Pick<Product, "slug" | "shortName" | "model" | "phase" | "kva" | "dimensions" | "look">;

function guessLook(p: ProductInfo): Look {
  const kva = p.kva ?? 10;
  const base = { model: p.model || p.shortName, brand: "lioa" };
  if (p.phase === 3)
    return { ...base, shape: "tower", body: "white", frame: "brown", ink: "blue", meters: "std3x2", breaker: "three", lamp: "green", vents: "2x2", wheels: "black" };
  const big = kva >= 20;
  return {
    ...base,
    shape: "half",
    body: "brown",
    ink: "red",
    meters: "std2x1",
    breaker: big ? "two" : "one",
    side: "grip",
    top: big ? 0 : 2,
    vents: big ? "3x2" : kva > 10 ? "2x2" : "2x1",
    wheels: big ? "black" : undefined,
  };
}

function guessSize(p: ProductInfo): number[] {
  const kva = p.kva ?? 10;
  if (p.phase === 3) return kva > 45 ? [565, 800, 1250] : kva > 15 ? [390, 545, 1090] : [365, 480, 715];
  return kva > 15 ? [480, 700, 660] : kva > 10 ? [312, 562, 510] : kva > 5 ? [240, 415, 355] : [220, 305, 305];
}

export function machineOf(p: ProductInfo): Machine {
  const look = p.look ?? table[p.slug] ?? guessLook(p);
  const listed = look.skip ? null : parseSize(p.dimensions, look);
  if (listed) return { look, size: listed, known: { w: true, d: true, h: true } };
  const [w, d, h] = look.size ?? look.ratio ?? guessSize(p);
  const sure = !!look.size && look.skip !== "all";
  return { look, size: { w, d, h }, known: { w: sure && look.skip !== "w", d: sure, h: sure } };
}
