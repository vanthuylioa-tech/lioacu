import type { ListingItem } from "@/lib/types";

/** Mỗi nhóm quảng cáo một mục. Thêm mục mới là có ngay trang /lp/<keyword>. */
export interface Landing {
  keyword: string;
  title: string;
  /** Phần được tô vàng trong H1 phải nằm nguyên văn trong `h1` */
  h1: string;
  highlight: string;
  intro: string;
  phase: 1 | 3;
  /** Ưu tiên máy gần mức công suất này */
  focusKva: number | null;
  usedOnly: boolean;
  capacityOptions: string[];
  ticks: string[];
}

const commonTicks = ["Chạy tải thực tế trước khi giao", "Gửi video đúng máy qua Zalo"];

export const landings: Landing[] = [
  {
    keyword: "on-ap-lioa-3-pha-cu",
    title: "Ổn áp LIOA 3 pha cũ 30–2000kVA cho nhà xưởng",
    h1: "Ổn áp LIOA 3 pha cũ 30 – 2000kVA cho nhà xưởng",
    highlight: "30 – 2000kVA",
    intro: "Gửi danh sách máy móc, kỹ thuật viên tính công suất và báo giá kèm video chạy tải.",
    phase: 3,
    focusKva: null,
    usedOnly: false,
    capacityOptions: ["30–100kVA", "100–300kVA", "Trên 300kVA", "Chưa rõ, cần tư vấn"],
    ticks: [...commonTicks, "Khảo sát tải trước khi báo giá", "Giao, lắp đặt và nghiệm thu tận xưởng"],
  },
  {
    keyword: "on-ap-lioa-1-pha-cu",
    title: "Ổn áp LIOA 1 pha cũ cho gia đình, cửa hàng",
    h1: "Ổn áp LIOA 1 pha cũ, đã test tải",
    highlight: "đã test tải",
    intro: "Nhắn số điều hoà, tủ lạnh, bình nóng lạnh đang dùng, chúng tôi chọn máy vừa đủ công suất.",
    phase: 1,
    focusKva: null,
    usedOnly: true,
    capacityOptions: ["3–5kVA", "7,5–10kVA", "15–20kVA", "Chưa rõ, cần tư vấn"],
    ticks: [...commonTicks, "Dây đồng, dải điện vào từ 50V", "Xem máy tại 3 cửa hàng Hà Nội"],
  },
  {
    keyword: "on-ap-lioa-10kva",
    title: "Ổn áp LIOA 10kVA – mới tồn kho, siêu lướt, đã qua sử dụng",
    h1: "Ổn áp LIOA 10kVA cho nhà 2–3 điều hoà",
    highlight: "10kVA",
    intro: "Có đủ máy mới tồn kho, siêu lướt và đã qua sử dụng để bạn chọn theo ngân sách.",
    phase: 1,
    focusKva: 10,
    usedOnly: false,
    capacityOptions: ["7,5–10kVA", "15–20kVA", "Chưa rõ, cần tư vấn"],
    ticks: [...commonTicks, "DRI chịu điện yếu từ 90V", "Xem máy tại 3 cửa hàng Hà Nội"],
  },
];

export function getLanding(keyword: string) {
  return landings.find((l) => l.keyword === keyword);
}

export function pickLandingItems(landing: Landing, items: ListingItem[], limit = 4) {
  const focus = landing.focusKva;
  const distance = (i: ListingItem) => (focus ? Math.abs((i.kva ?? 0) - focus) : 0);
  return items
    .filter((i) => i.phase === landing.phase && i.stock !== 0 && (!landing.usedOnly || i.condition !== "moi"))
    .sort((a, b) => distance(a) - distance(b))
    .slice(0, limit);
}
