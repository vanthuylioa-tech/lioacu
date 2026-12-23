import type { ListingItem } from "@/lib/types";

/**
 * Khu Sale Noel ở trang chủ (link thẳng: /#noel).
 * Đổi máy thì sửa `skus`, theo đúng thứ tự muốn hiện. Giá, giá gạch, ảnh lấy từ trang quản trị,
 * không ghi ở đây. Máy bị ẩn hoặc hết hàng thì tự rơi khỏi khu này.
 */
export const noel = {
  /** Hết giờ này cả khu tự ẩn */
  endsAt: "2027-01-03T23:59:59+07:00",
  title: "Sale Noel",
  intro: "Ổn áp LIOA cho gia đình và nhà xưởng, chạy tải trước khi giao.",
  /** DRI 10kVA, DRI 7,5kVA, DRI 5kVA đã qua sử dụng; SH3 30kVA 3 pha tồn kho */
  skus: ["SP839", "SP1160", "SP825", "SP1210"],
};

/** Máy trong khu Noel, theo thứ tự `skus`. Hết hạn thì trả về rỗng. */
export function pickNoelItems(listing: ListingItem[], now = Date.now()) {
  if (now > Date.parse(noel.endsAt)) return [];
  return noel.skus
    .map((sku) => listing.find((i) => i.sku === sku))
    .filter((i): i is ListingItem => i !== undefined && i.stock !== 0);
}
