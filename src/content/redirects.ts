/**
 * URL của web WordPress cũ → trang mới (301).
 *
 * Sản phẩm: 104 sản phẩm cũ đã nhập sang với đúng slug cũ (npm run import:wp), nên
 * /san-pham/<slug>/ cũ mở thẳng trang mới, không cần khai báo. Slug cũ có emoji (⚡) tự
 * chuyển sang slug đã bỏ emoji. Khi xoá hẳn một sản phẩm, thêm slug của nó vào
 * `oldProducts` để trỏ về trang khác thay vì báo 404.
 */
export const oldProducts: Record<string, string> = {};

export const oldCategories: Record<string, string> = {
  "lioa-nhat-linh": "/",
  "on-ap-lioa-1-pha": "/on-ap-lioa-1-pha",
  "on-ap-lioa-3-pha-kho": "/on-ap-3-pha-kho",
  "lioa-3kva": "/on-ap-lioa-1-pha",
  "lioa-5kva": "/on-ap-lioa-1-pha?kva=5",
  "lioa-7-5kva": "/on-ap-lioa-1-pha?kva=7.5",
  "lioa-10kva": "/on-ap-lioa-1-pha?kva=10",
  "lioa-15kva": "/on-ap-lioa-1-pha?kva=15",
  "lioa-20kva": "/on-ap-lioa-1-pha?kva=20",
  "lioa-25kva": "/on-ap-lioa-1-pha",
  "lioa-30kva": "/on-ap-lioa-1-pha",
  "lioa-50kva": "/on-ap-lioa-1-pha",
  "on-ap-lioa-3-pha-3kva": "/on-ap-3-pha-kho",
  "on-ap-lioa-3-pha-15kva": "/on-ap-3-pha-kho",
  "on-ap-lioa-3-pha-20kva": "/on-ap-3-pha-kho",
  "on-ap-lioa-3-pha-45kva": "/on-ap-3-pha-kho",
  "on-ap-lioa-3-pha-60kva": "/on-ap-3-pha-kho?kva=60",
  "on-ap-lioa-3-pha-75kva": "/on-ap-3-pha-kho?kva=75",
  "on-ap-lioa-3-pha-100kva": "/on-ap-3-pha-kho?kva=100",
  "on-ap-lioa-3-pha-cu": "/on-ap-3-pha-kho",
  "on-ap-lioa-3-pha-30kva": "/on-ap-3-pha-kho?kva=30",
  "bien-ap-ha-ap-3-pha": "/bien-ap-ha-ap-3-pha",
  "bien-ap-ha-ap-3-pha-tu-ngau": "/bien-ap-ha-ap-3-pha",
  "lioa-7-5kva-on-ap-lioa-1-pha": "/on-ap-lioa-1-pha?kva=7.5",
};
