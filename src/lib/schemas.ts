import { z } from "zod";
import { site } from "@/content/site";
import { normalizePhone } from "./phone";

const text = (max: number) => z.string().trim().max(max, "Nội dung quá dài");
const optionalText = (max: number) =>
  text(max)
    .nullish()
    .transform((v) => v || null);

const phone = z.string().transform((value, ctx) => {
  const normalized = normalizePhone(value);
  if (!normalized) {
    ctx.addIssue({ code: "custom", message: "Số điện thoại chưa đúng, ví dụ 0988 230 699" });
    return z.NEVER;
  }
  return normalized;
});

const cartItems = z
  .array(z.object({ sku: z.string().min(1).max(64), qty: z.number().int().min(1).max(99) }))
  .max(50);

export const cartSchema = z.object({ items: cartItems, coupon: optionalText(32) });

export const orderSchema = z
  .object({
    items: cartItems.min(1, "Giỏ hàng đang trống"),
    coupon: optionalText(32),
    /** Tổng tiền khách đang thấy trên màn hình, để phát hiện giá vừa đổi */
    expectedTotal: z.number().int().nonnegative(),
    name: text(100).min(2, "Vui lòng nhập họ tên"),
    phone,
    address: optionalText(300),
    province: text(60).min(1, "Vui lòng chọn tỉnh/thành"),
    note: optionalText(500),
    method: z.enum(["delivery", "pickup"]),
    storeId: z
      .enum(site.stores.map((s) => s.id) as [string, ...string[]])
      .nullish()
      .transform((v) => v ?? null),
    payment: z.enum(["cod", "bank"]),
    invoice: z
      .object({
        companyName: text(200).min(2, "Vui lòng nhập tên công ty"),
        taxCode: z
          .string()
          .trim()
          .regex(/^\d{10}(-\d{3})?$|^\d{12}$/, "Mã số thuế gồm 10 hoặc 12 số"),
      })
      .nullish()
      .transform((v) => v ?? null),
  })
  // `when` để báo các lỗi này cùng lúc với lỗi ở ô khác, không đợi khách sửa xong mới hiện
  .refine((order) => order.method !== "delivery" || !!order.address, {
    path: ["address"],
    message: "Vui lòng nhập địa chỉ lắp đặt",
    when: () => true,
  })
  .refine((order) => order.method !== "pickup" || !!order.storeId, {
    path: ["storeId"],
    message: "Vui lòng chọn cửa hàng",
    when: () => true,
  });

export const quoteSchema = z.object({
  kind: z.enum(["bao-gia", "goi-lai", "thu-mua", "sua-chua"]),
  phone,
  name: optionalText(100),
  phase: optionalText(20),
  capacity: optionalText(60),
  province: optionalText(60),
  productSku: optionalText(64),
  note: optionalText(1000),
  source: optionalText(500),
  /** Ô bẫy bot, người thật không nhìn thấy */
  contact_ref: optionalText(200),
});
