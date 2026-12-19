import { textToBlocks } from "@/lib/content-text";
import type { Product } from "@/lib/types";
import data from "./catalog.json";
import intros from "./product-intros.json";

/**
 * Sản phẩm nhập từ web WooCommerce cũ bằng `npm run import:wp` (ghi đè catalog.json).
 * Khi đã nối MySQL, danh sách này chỉ dùng để nạp lần đầu vào database trống;
 * sau đó sửa sản phẩm ở trang quản trị /quan-tri.
 */
export const importedProducts = data as Product[];

/** Bài giới thiệu viết lại, theo slug. Để riêng để `npm run import:wp` không ghi đè mất. */
const rewritten: Record<string, { description: string; text: string } | undefined> = intros;

export const catalogProducts: Product[] = importedProducts.map((p) => {
  const intro = rewritten[p.slug];
  return intro ? { ...p, description: intro.description, body: textToBlocks(intro.text) } : p;
});
