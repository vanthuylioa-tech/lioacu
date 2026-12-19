# LIOA Nhật Linh – website bán hàng

Next.js 15 (App Router), TypeScript, Tailwind CSS v4. Giao diện và API nằm chung một app.

## Chạy

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:4310
```

| Lệnh | Việc |
| --- | --- |
| `npm run build && npm start` | Build và chạy bản chính thức |
| `npm test` | Test bộ lọc, giỏ hàng, số điện thoại, 301, feed |
| `npm run typecheck`, `npm run lint` | Kiểm tra kiểu và lint |

## Sửa nội dung ở đâu

| Muốn sửa | File |
| --- | --- |
| Số điện thoại, cửa hàng, MST, bảo hành, tài khoản ngân hàng, hạn flash sale, đánh giá Google | `src/content/site.ts` |
| Sản phẩm, giá, tồn kho, ảnh, video, GLB (đến khi có MySQL) | `src/content/seed-products.ts` |
| Danh mục và đoạn tư vấn cuối trang | `src/content/categories.ts` |
| Landing quảng cáo `/lp/<keyword>` | `src/content/landings.ts` |
| Câu hỏi thường gặp, chính sách | `src/content/faq.ts`, `src/content/policies.ts` |
| Chuyển hướng URL cũ | `src/content/redirects.ts` |

Trong `site.ts`, mục nào đang là `null` thì giao diện tự ẩn hoặc dùng câu trung tính. Điền vào là hiện.

## API

| Method | Đường dẫn | Việc |
| --- | --- | --- |
| GET | `/api/products?danh-muc=` hoặc `?q=` | Danh sách, tìm kiếm |
| GET | `/api/products/[slug]` | Chi tiết |
| POST | `/api/cart` | Tính lại giá, tồn kho, mã giảm giá |
| POST | `/api/orders` | Đặt hàng |
| POST | `/api/quotes` | Báo giá, gọi lại, thu mua |

Thành công trả `{ ok: true, data }`, lỗi trả `{ ok: false, error, fieldErrors? }`. Giá luôn tính trên máy chủ.

## Nối MySQL

Mọi truy cập dữ liệu đi qua `src/server/repositories`.

1. Tạo database rồi chạy `db/schema.sql`.
2. `npm i mysql2`, đặt `DATABASE_URL`.
3. Viết `src/server/repositories/mysql.ts` theo interface trong `types.ts`.
4. Đổi một dòng trong `src/server/repositories/index.ts`.

Khi tạo đơn bằng MySQL, trừ tồn kho trong cùng transaction: `UPDATE product_variants SET stock = stock - ? WHERE sku = ? AND stock >= ?`.

**Trước khi nối**, đơn hàng và báo giá ghi vào `.data/orders.jsonl` và `.data/quotes.jsonl`; tồn kho không tự trừ. Cách này cần máy chủ có ổ đĩa ghi được (VPS). Trên Vercel hoặc serverless, form sẽ báo lỗi cho khách.

## Google Ads

Đặt `NEXT_PUBLIC_GTM_ID`, rồi cấu hình GA4 và Google Ads trong GTM. Web đẩy các sự kiện sau vào `dataLayer`:

| Sự kiện | Dữ liệu kèm |
| --- | --- |
| `click_call`, `click_zalo` | `placement` |
| `submit_quote` | `form_kind`, `user_data.phone_number` |
| `add_to_cart` | `ecommerce` |
| `purchase` | `ecommerce`, `user_data.phone_number` |

`user_data.phone_number` ở dạng +84…, dùng cho Enhanced Conversions. Feed Merchant Center: `/merchant-feed.xml`; máy chưa có ảnh không nằm trong feed.
