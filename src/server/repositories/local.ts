import "server-only";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { seedProducts } from "@/content/seed-products";
import type { Repositories } from "./types";

/**
 * Bản tạm dùng khi chưa có MySQL: sản phẩm đọc từ dữ liệu mẫu, đơn hàng và yêu cầu
 * báo giá ghi nối vào .data/*.jsonl. Chỉ chạy được trên máy chủ có ổ đĩa ghi được;
 * trên Vercel/serverless, lệnh ghi sẽ báo lỗi thay vì âm thầm làm mất đơn.
 */
const DATA_DIR = path.join(process.cwd(), ".data");

async function appendRecord(file: string, record: unknown) {
  await mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
  await appendFile(path.join(DATA_DIR, file), `${JSON.stringify(record)}\n`, { mode: 0o600 });
}

export const localRepositories: Repositories = {
  catalog: {
    listProducts: async () => seedProducts,
    getProduct: async (slug) => seedProducts.find((p) => p.slug === slug) ?? null,
  },
  orders: { create: (order) => appendRecord("orders.jsonl", order) },
  quotes: { create: (quote) => appendRecord("quotes.jsonl", quote) },
  coupons: { findByCode: async () => null },
};
