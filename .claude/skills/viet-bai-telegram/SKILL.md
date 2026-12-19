---
name: viet-bai-telegram
description: Lấy các máy kỹ thuật viên đăng trong nhóm Telegram "viết bài" của web LIOA Cũ (lioacu.com), xem ảnh, viết bài sản phẩm, vẽ mô hình 3D theo ảnh gốc, dựng video giới thiệu, gắn video thợ quay, rồi thêm vào web ở dạng ẩn để chủ shop duyệt. Dùng khi người dùng bảo viết bài từ Telegram, lấy máy mới từ nhóm, hoặc gõ /viet-bai-telegram.
---

# Viết bài từ nhóm Telegram "viết bài"

Kỹ thuật viên đăng ảnh, video và ghi chú từng máy vào nhóm. Web (bot @LIOA_Cu_Don_Hang_bot) đã lưu
sẵn mỗi máy thành một "tin" có ảnh trên lioacu.com. Việc của Claude, **mỗi máy đủ cả 4 phần**:

1. Bài viết (thêm sản phẩm ẩn qua API)
2. Mô hình 3D vẽ theo ảnh gốc của máy
3. Video giới thiệu dựng từ mô hình 3D và ảnh thật
4. Video thợ quay (nếu tin có video): gắn vào bài, đứng trước video giới thiệu

Thiếu phần nào là chưa xong máy đó.

## 1. Lấy tin chờ viết

Khoá và địa chỉ nằm trong `.env.local` (không commit): `CONTENT_API_KEY`, `CONTENT_API_URL`.

```bash
set -a; . ./.env.local; set +a
curl -s "$CONTENT_API_URL/api/content/telegram?status=moi" -H "Authorization: Bearer $CONTENT_API_KEY"
```

Mỗi tin: `id`, `author`, `text` (ghi chú gộp), `images`, `videos` (đường dẫn `/media/...`, ghép với `baseUrl`).
Không có tin nào thì báo người dùng rồi dừng.

## 2. Xem ảnh

Tải ảnh vào thư mục tạm của phiên (scratchpad), mỗi tin một thư mục, rồi mở bằng Read để nhìn:
model trên tem, đồng hồ, dải điện vào, tình trạng vỏ, lõi dây. Chỉ ghi điều thấy rõ trong ảnh hoặc có trong ghi chú.

## 3. Thiếu thông tin thì hỏi, không đoán

Bắt buộc phải có: **giá**, **tình trạng** (moi | sieu-luot | loai-a | loai-b), **model/công suất**.
Thiếu cái nào thì hỏi người dùng (gom các tin thiếu vào một câu hỏi), không tự bịa giá hay thông số.
Tin không phải máy để bán (chào hỏi, ảnh nhầm): hỏi người dùng rồi đánh dấu bỏ qua:

```bash
curl -s -X PATCH "$CONTENT_API_URL/api/content/telegram/<id>" -H "Authorization: Bearer $CONTENT_API_KEY" \
  -H 'Content-Type: application/json' -d '{"status":"bo"}'
```

## 4. Viết bài

Giọng văn như 104 bài đã có (xem vài bài trong `src/content/product-intros.json`):
- Câu ngắn, nói chuyện với khách thật: máy hợp nhà nào, điện yếu cỡ nào, dùng mấy điều hoà.
- Không thổi phồng ("đỉnh cao", "hoàn hảo", "số 1"), không hứa điều shop chưa cam kết (bảo hành, miễn phí giao, 24/7).
- Không bịa thông số. Không có trong ghi chú hay ảnh thì không viết.
- Kết bài mời khách nhắn số thiết bị để shop tính công suất / gửi video chạy tải.

Các trường (POST `/api/content/products`):
- `telegramPostId`: id tin. Web dùng làm mã SKU (TG<id>) và đánh dấu tin "đã viết".
- `name` ("Ổn áp LIOA DRI 10kVA"), `shortName` ("LIOA DRI 10kVA"), `headline` (tiêu đề đầy đủ, có 1 pha/3 pha, công suất, tình trạng: thành slug).
- `model`, `brand` (LIOA | Standa | Ruler…), `series` (SH, DRI, DRII, NL, SH3, DR3…).
- `categorySlug`: on-ap-lioa-1-pha | on-ap-3-pha-kho | on-ap-3-pha-ngam-dau | bien-ap-ha-ap-3-pha | o-cam-day-cap.
- `phase` 1|3, `kva`, `inputMin`/`inputMax` (V), `output`, `winding` ("Dây đồng"), `dimensions`, `weightKg`: chỉ khi biết, còn lại bỏ.
- `highlights`: 2–4 nhãn ngắn ("90–250V", "Dây đồng").
- `description`: 1–2 câu tóm tắt (50+ ký tự) cho Google.
- `body`: mảng khối `{type:"paragraph",text}`, `{type:"heading",text}`, `{type:"list",items}`.
- `variants`: thường 1 phần tử `{condition, price, images:[{src, alt}], clearance?}`. `src` giữ nguyên `/media/...` của tin; ảnh rõ nhất đặt đầu; `alt` mô tả ngắn có tên máy.
- `videos`: **tin có video thì bắt buộc đưa vào**, mỗi video `{src:"/media/video/...", poster:<ảnh đầu của tin>, title}`;
  title nói rõ nội dung, ví dụ "Video máy chạy thực tế LIOA DRI 10kVA". Video giới thiệu dựng ở bước 6 tự hiện
  sau các video này, không đưa vào `videos`.
- `published`: để `false` (mặc định). Chỉ đặt `true` khi người dùng bảo đăng luôn.

Ghi payload ra file JSON trong scratchpad rồi gửi:

```bash
curl -s -X POST "$CONTENT_API_URL/api/content/products" -H "Authorization: Bearer $CONTENT_API_KEY" \
  -H 'Content-Type: application/json' --data-binary @<file>.json
```

Lỗi 422 có `fieldErrors`: sửa đúng trường đó rồi gửi lại. 409: trùng slug (đổi `slug`) hoặc tin đã viết.

Trả về `slug`: dùng cho bước 5 và 6.

## 5. Vẽ mô hình 3D theo ảnh gốc

Mô hình 3D trên trang sản phẩm vẽ theo "hồ sơ ngoại hình" của máy trong `src/content/machine-looks.json`
(mỗi máy một dòng, khoá là `slug`). Chưa có hồ sơ thì web vẽ máy chung chung theo số pha và công suất: không được để vậy.

1. Mở lại ảnh gốc của tin (đã tải ở bước 2), ảnh chụp thẳng mặt máy là chính. Nhìn: dáng máy, màu vỏ,
   màu khung và tấm mặt, logo, chữ model, màu chữ, kiểu và số đồng hồ, kiểu át, tay cầm hai bên,
   đèn, khe gió, bánh xe, ổ cắm.
2. Tìm 2–3 máy cũ cùng hãng, cùng dòng trong `machine-looks.json` làm mẫu, rồi thêm một dòng cho `slug` mới.
   Ý nghĩa từng trường ở `src/lib/machine/types.ts`. Chỉ dùng giá trị đã có trong file
   (vd. `shape` half|wide|tower|triple|fans; `meters` std2x1, sq2x1, led1x1…; `breaker` one, two, three, dual2…),
   đừng đặt tên mới vì bộ vẽ không biết.
   Kích thước: bài có `dimensions` thì web tự dùng. Không có thì ghi `ratio` [rộng, sâu, cao] ước theo ảnh
   (chỉ là tỉ lệ, không hiện số đo). Không bao giờ ghi `size` khi không có số đo thật.
3. Dựng thử (bước 6 làm luôn cả video), rồi mở `public/3d/<slug>.webp` bằng Read, đặt cạnh ảnh gốc mà so:
   màu, đồng hồ, át, tay cầm, bánh xe đã giống chưa. Chưa giống thì sửa hồ sơ, dựng lại. Tối đa 3 vòng;
   chỗ nào bộ vẽ không có kiểu giống thì chọn kiểu gần nhất và ghi `note`.

## 6. Dựng video giới thiệu

```bash
npm run media -- --api <slug> [<slug> …]
```

Lệnh lấy sản phẩm vừa thêm (kể cả đang ẩn) qua API, mở Chrome, dựng:
- `public/3d/<slug>.webp`: ảnh 3D hiện ngay khi mở trang
- `public/videos/<slug>.mp4` và `.webp` (ảnh bìa): video giới thiệu khoảng 20 giây, dùng mô hình 3D và 2 ảnh
  đầu của máy (tải từ lioacu.com)
- thêm `slug` vào `src/content/product-media.json`

Mở `public/videos/<slug>.webp` xem ảnh bìa có đúng máy và đúng chữ không. Lệnh báo "Không có sản phẩm này":
bước 4 chưa thêm được, quay lại bước 4.

## 7. Đưa 3D và video lên web

Hồ sơ 3D và video nằm trong code, nên phải deploy mới hiện trên web (bài viết thì đã có trong MySQL từ bước 4).
Chỉ commit đúng file của các máy vừa làm:

```bash
git add src/content/machine-looks.json src/content/product-media.json public/3d/<slug>.webp public/videos/<slug>.mp4 public/videos/<slug>.webp
git commit -m "Bài mới từ nhóm Telegram: <tên máy>, …"
```

Đẩy lên `main` (Hostinger tự build lại, khoảng vài phút) **sau khi người dùng đồng ý**. Hỏi một lần cho cả lượt.
Chạy `npx vitest run src/lib/machine` trước khi đẩy.

## 8. Báo lại

Mỗi máy một dòng: tên máy, giá, có mấy video (thợ quay + giới thiệu), link `adminUrl` để duyệt. Nhắc: sản phẩm
đang ẩn, đợi deploy xong rồi vào trang quản trị → Sản phẩm, xem lại bài, 3D, video rồi bấm hiện. Tin nào còn
thiếu thông tin thì liệt kê để người dùng hỏi kỹ thuật viên.
