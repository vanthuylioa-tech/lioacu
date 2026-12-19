export type ConditionId = "moi" | "sieu-luot" | "loai-a" | "loai-b";
export type Phase = 1 | 3;

export interface ProductImage {
  src: string;
  alt: string;
}

export interface InspectionItem {
  label: string;
  note: string;
}

/** Một tình trạng máy của một model. Mỗi biến thể là một dòng tồn kho, có SKU riêng. */
export interface Variant {
  sku: string;
  condition: ConditionId;
  price: number;
  compareAtPrice: number | null;
  /** null = còn hàng nhưng chưa chốt số lượng */
  stock: number | null;
  clearance: boolean;
  storeStock: { storeId: string; qty: number }[];
  images: ProductImage[];
  inspection: InspectionItem[];
}

export interface ProductVideo {
  youtubeId: string;
  title: string;
  /** ISO 8601, ví dụ PT2M45S */
  duration: string;
  uploadDate: string;
}

export interface Product {
  slug: string;
  name: string;
  shortName: string;
  headline: string;
  model: string;
  brand: "LIOA" | "Standa";
  series: string;
  categorySlug: string;
  phase: Phase | null;
  kva: number | null;
  inputMin: number | null;
  inputMax: number | null;
  output: string | null;
  winding: string | null;
  dimensions: string | null;
  weightKg: number | null;
  highlights: string[];
  suitableFor: string[];
  description: string;
  videos: ProductVideo[];
  model3d: { glb: string; usdz: string | null } | null;
  /** Ảnh xoay 360°, theo thứ tự góc chụp */
  spinFrames: string[];
  interiorImages: ProductImage[];
  variants: Variant[];
}

/** Dạng phẳng cho lưới sản phẩm: một thẻ = một model + một tình trạng. */
export interface ListingItem {
  sku: string;
  href: string;
  name: string;
  shortName: string;
  model: string;
  brand: Product["brand"];
  series: string;
  categorySlug: string;
  phase: Phase | null;
  kva: number | null;
  inputMin: number | null;
  inputMax: number | null;
  highlights: string[];
  condition: ConditionId;
  price: number;
  compareAtPrice: number | null;
  stock: number | null;
  clearance: boolean;
  image: ProductImage | null;
}

export interface CartItemInput {
  sku: string;
  qty: number;
}

export interface PricedLine {
  sku: string;
  name: string;
  condition: ConditionId;
  href: string;
  image: ProductImage | null;
  qty: number;
  maxQty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface PricedCart {
  lines: PricedLine[];
  /** SKU không còn bán hoặc hết hàng, đã bị loại khỏi giỏ */
  unavailable: string[];
  /** SKU bị giảm số lượng vì vượt tồn kho */
  adjusted: string[];
  subtotal: number;
  discount: number;
  coupon: string | null;
  /** Phí giao chưa gồm ở đây: nhân viên báo khi gọi xác nhận */
  total: number;
}

export interface Order {
  code: string;
  createdAt: string;
  customer: { name: string; phone: string; address: string | null; province: string; note: string | null };
  fulfilment: { method: "delivery" | "pickup"; storeId: string | null };
  payment: "cod" | "bank";
  invoice: { companyName: string; taxCode: string } | null;
  lines: { sku: string; name: string; qty: number; unitPrice: number }[];
  subtotal: number;
  discount: number;
  coupon: string | null;
  total: number;
}

export interface QuoteRequest {
  id: string;
  createdAt: string;
  kind: "bao-gia" | "goi-lai" | "thu-mua";
  phone: string;
  name: string | null;
  phase: string | null;
  capacity: string | null;
  province: string | null;
  productSku: string | null;
  note: string | null;
  /** Trang khách gửi form, ví dụ /lp/on-ap-lioa-3-pha-cu?gclid=… */
  source: string | null;
}

export interface Coupon {
  code: string;
  type: "percent" | "amount";
  value: number;
  minSubtotal: number;
  expiresAt: string | null;
}
