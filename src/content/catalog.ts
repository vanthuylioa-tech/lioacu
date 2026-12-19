import type { Product } from "@/lib/types";
import data from "./catalog.json";

/**
 * Sản phẩm nhập từ web WooCommerce cũ bằng `npm run import:wp` (ghi đè catalog.json).
 * Khi đã nối MySQL, danh sách này chỉ dùng để nạp lần đầu vào database trống;
 * sau đó sửa sản phẩm ở trang quản trị /quan-tri.
 */
export const catalogProducts = data as Product[];
