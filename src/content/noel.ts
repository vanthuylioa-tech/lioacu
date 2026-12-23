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
  /**
   * Giá máy MỚI cùng dòng, cùng công suất, chưa VAT, để ghi "Rẻ hơn máy mới …%". Không phải giá cũ của máy này.
   * DRI 10kVA: giá bán ở lioahanoi.com. DRI 7,5 và 5kVA: giá bán lẻ trên thị trường (5,88tr và 3,78tr gồm VAT),
   * đã trừ VAT 8% và làm tròn xuống. Xem ngày 23/12/2026; giá máy mới đổi thì sửa ở đây.
   */
  newPrices: { SP839: 7_200_000, SP1160: 5_400_000, SP825: 3_500_000 } as Record<string, number>,
};

/** Máy trong khu Noel, theo thứ tự `skus`. Hết hạn thì trả về rỗng. */
export function pickNoelItems(listing: ListingItem[], now = Date.now()) {
  if (now > Date.parse(noel.endsAt)) return [];
  return noel.skus
    .map((sku) => listing.find((i) => i.sku === sku))
    .filter((i): i is ListingItem => i !== undefined && i.stock !== 0);
}
