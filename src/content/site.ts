/**
 * Thông tin doanh nghiệp dùng chung cho toàn site.
 *
 * Giá trị `null` là chỗ bản thiết kế còn để trống ([X] tháng, [MÃ SỐ THUẾ]…).
 * Giao diện tự ẩn hoặc dùng câu trung tính khi gặp `null`, nên cứ điền số thật
 * vào đây là web hiện ra, không phải sửa component.
 */

export interface Store {
  id: string;
  name: string;
  shortAddress: string;
  street: string;
  district: string;
  /** Link hồ sơ cửa hàng trên Google Maps; chưa có thì web tìm theo địa chỉ */
  mapUrl?: string;
}

export interface GoogleReviews {
  rating: number;
  count: number;
  /** Tỉ lệ % cho 5★, 4★, 3★, 1–2★ */
  breakdown: [number, number, number, number];
  url: string;
  quotes: { author: string; context: string; text: string }[];
}

export const site = {
  name: "LIOA Cũ",
  /** Chữ đứng cạnh logo LiOA: logo đã có chữ LiOA nên không ghi lại */
  logoText: "Cũ",
  legalName: "Công ty TNHH Thương mại và Sản xuất Nhật Linh",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://lioacu.com").replace(/\/$/, ""),
  description:
    "Ổn áp, biến áp LIOA mới tồn kho, siêu lướt và đã qua sử dụng. Kiểm tra tải trước khi giao, giao hàng toàn quốc, nhận sửa ổn áp tại 3 cửa hàng Hà Nội.",

  hotline: { display: "0988 230 699", tel: "+84988230699" },
  hotline2: { display: "0943 330 240", tel: "+84943330240" },
  zaloUrl: "https://zalo.me/0988230699",

  taxCode: "0106750669" as string | null,
  facebookUrl: "https://www.facebook.com/lioanhatlinh332" as string | null,
  /** Trang Google Maps (Google Business Profile) của cửa hàng */
  googleMapsUrl: null as string | null,
  /** Hồ sơ khác của chính shop (YouTube, TikTok, trang vàng…), đưa vào sameAs để AI nhận ra cùng một doanh nghiệp */
  otherProfiles: [] as string[],

  /** Bảo hành bao nhiêu tháng */
  warrantyMonths: 36 as number | null,
  /** Đổi máy trong bao nhiêu ngày nếu lỗi kỹ thuật */
  exchangeDays: null as number | null,
  /** false thì web ghi "báo phí trước khi giao" */
  freeShipping: true as boolean,
  /** false: mọi chỗ hiện giá có ghi chú chưa gồm thuế VAT */
  priceIncludesVat: false as boolean,
  /** Giao máy 3 pha trong bao nhiêu ngày */
  threePhaseLeadDays: null as number | null,
  /** Tổng số máy đã giao, ví dụ "12.000+" */
  deliveredCount: null as string | null,

  /** Thời điểm kết thúc flash sale (ISO, có múi giờ). Ví dụ "2027-01-05T23:59:59+07:00" */
  flashSaleEndsAt: null as string | null,

  /** Chỉ điền số liệu thật lấy từ Google Maps */
  googleReviews: null as GoogleReviews | null,

  /** Logo khách hàng trên landing 3 pha (ảnh đặt trong /public) */
  customerLogos: [] as { name: string; src: string }[],

  /** Tài khoản nhận tiền, dùng để sinh mã VietQR. bankId xem tại vietqr.io */
  bank: null as { bankId: string; bankName: string; accountNo: string; accountName: string } | null,

  stores: [
    {
      id: "ha-dong",
      name: "Hà Đông",
      shortAddress: "Lô 566B Ngõ Đình 1, Xa La, Phúc La",
      street: "Lô 566B Ngõ Đình 1, TDP 10, khu Xa La, Phúc La",
      district: "Hà Đông",
    },
    {
      id: "giai-phong",
      name: "Hoàng Mai",
      shortAddress: "1031 Giải Phóng",
      street: "1031 Giải Phóng",
      district: "Hoàng Mai",
      mapUrl: "https://www.google.com/maps?cid=2730759167280628897",
    },
    {
      id: "thanh-ha",
      name: "Thanh Hà",
      shortAddress: "B1.1 LK05-03, KĐT Thanh Hà",
      street: "B1.1 LK05-03, KĐT Thanh Hà",
      district: "Hà Đông",
      mapUrl: "https://www.google.com/maps?cid=8131222100312760700",
    },
  ] satisfies Store[] as Store[],
};

/** Hồ sơ bên ngoài của shop: dùng cho sameAs trong JSON-LD */
export function siteProfiles() {
  return [site.zaloUrl, site.facebookUrl, site.googleMapsUrl, site.googleReviews?.url, ...site.otherProfiles].filter(
    (url, i, all): url is string => Boolean(url) && all.indexOf(url) === i,
  );
}

export function storeAddress(store: Store) {
  return `${store.street}, ${store.district}, Hà Nội`;
}

export function storeDirectionsUrl(store: Store) {
  return store.mapUrl ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(storeAddress(store))}`;
}

export const warrantyText = site.warrantyMonths
  ? `Bảo hành ${site.warrantyMonths} tháng tại cửa hàng`
  : "Bảo hành tại cửa hàng";

export const shippingText = site.freeShipping ? "Miễn phí giao hàng" : "Giao hàng toàn quốc, báo phí trước khi giao";

export const vatText = site.priceIncludesVat ? "Giá đã bao gồm thuế VAT" : "Giá chưa bao gồm thuế VAT";
