import "server-only";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { catalogProducts } from "@/content/catalog";
import { oldProducts } from "@/content/redirects";
import type { StoredOrder, StoredQuote } from "@/lib/types";
import { ReadOnlyStoreError, type Repositories } from "./types";

/**
 * Bản tạm dùng khi chưa có MySQL: sản phẩm đọc từ src/content/catalog.json, đơn hàng và yêu cầu
 * báo giá ghi nối vào .data/*.jsonl. Chỉ chạy được trên máy chủ có ổ đĩa ghi được;
 * trên Vercel/serverless, lệnh ghi sẽ báo lỗi thay vì âm thầm làm mất đơn.
 * Trang quản trị chỉ xem được, không sửa được.
 */
const DATA_DIR = path.join(process.cwd(), ".data");

async function appendRecord(file: string, record: unknown) {
  await mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
  await appendFile(path.join(DATA_DIR, file), `${JSON.stringify(record)}\n`, { mode: 0o600 });
}

async function readRecords<T>(file: string, limit: number): Promise<T[]> {
  let text: string;
  try {
    text = await readFile(path.join(DATA_DIR, file), "utf8");
  } catch {
    return [];
  }
  return text
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as T)
    .reverse()
    .slice(0, limit);
}

const isPublished = (slug: string) => !Object.hasOwn(oldProducts, slug);

const readOnly = async () => {
  throw new ReadOnlyStoreError();
};

export const localRepositories: Repositories = {
  catalog: {
    listProducts: async () => catalogProducts.filter((p) => isPublished(p.slug)),
    getProduct: async (slug) => catalogProducts.find((p) => p.slug === slug && isPublished(slug)) ?? null,
  },
  orders: { create: (order) => appendRecord("orders.jsonl", order) },
  quotes: { create: (quote) => appendRecord("quotes.jsonl", quote) },
  coupons: { findByCode: async () => null },
  banners: { listLive: async () => [] },
  admin: {
    writable: false,
    listOrders: async (limit = 200) =>
      (await readRecords<StoredOrder>("orders.jsonl", limit)).map((o) => ({ ...o, status: "moi" as const })),
    listQuotes: async (limit = 200) =>
      (await readRecords<StoredQuote>("quotes.jsonl", limit)).map((q) => ({ ...q, status: "moi" as const })),
    listAllProducts: async () => catalogProducts.map((product) => ({ product, published: isPublished(product.slug) })),
    getProductForEdit: async (slug) => {
      const product = catalogProducts.find((p) => p.slug === slug);
      return product ? { product, published: isPublished(slug) } : null;
    },
    listMedia: async () => [],
    listBanners: async () => [],
    saveBanner: readOnly,
    deleteBanner: readOnly,
    setOrderStatus: readOnly,
    setQuoteStatus: readOnly,
    updateVariant: readOnly,
    updateProductContent: readOnly,
    setProductPublished: readOnly,
    addMedia: readOnly,
  },
};
