-- LIOA Nhật Linh – MySQL 8.0+
-- Khớp với kiểu dữ liệu trong src/lib/types.ts. Giá tính bằng đồng, không có số lẻ.

SET NAMES utf8mb4;

CREATE TABLE products (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug            VARCHAR(160) NOT NULL,
  name            VARCHAR(200) NOT NULL,
  short_name      VARCHAR(120) NOT NULL,
  headline        VARCHAR(255) NOT NULL,
  model           VARCHAR(64)  NOT NULL,
  brand           VARCHAR(32)  NOT NULL DEFAULT 'LIOA',
  series          VARCHAR(32)  NOT NULL,
  category_slug   VARCHAR(80)  NOT NULL COMMENT 'slug trong src/content/categories.ts',
  phase           TINYINT UNSIGNED NULL,
  kva             DECIMAL(7,1) NULL,
  input_min       SMALLINT UNSIGNED NULL,
  input_max       SMALLINT UNSIGNED NULL,
  output_voltage  VARCHAR(60)  NULL,
  winding         VARCHAR(60)  NULL,
  dimensions      VARCHAR(60)  NULL,
  weight_kg       DECIMAL(7,1) NULL,
  highlights      JSON NOT NULL COMMENT 'mảng chuỗi',
  suitable_for    JSON NOT NULL COMMENT 'mảng chuỗi',
  description     TEXT NOT NULL,
  model_glb       VARCHAR(500) NULL,
  model_usdz      VARCHAR(500) NULL,
  spin_frames     JSON NOT NULL COMMENT 'mảng URL ảnh xoay 360 độ',
  interior_images JSON NOT NULL COMMENT 'mảng {src, alt}',
  is_published    BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order      INT NOT NULL DEFAULT 0,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_products_slug (slug),
  KEY ix_products_category (category_slug, is_published, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Mỗi dòng là một tình trạng máy của một model
CREATE TABLE product_variants (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  product_id       INT UNSIGNED NOT NULL,
  sku              VARCHAR(64) NOT NULL,
  item_condition   ENUM('moi','sieu-luot','loai-a','loai-b') NOT NULL,
  price            BIGINT UNSIGNED NOT NULL,
  compare_at_price BIGINT UNSIGNED NULL,
  stock            INT UNSIGNED NULL COMMENT 'NULL = còn hàng, chưa chốt số lượng',
  is_clearance     BOOLEAN NOT NULL DEFAULT FALSE,
  images           JSON NOT NULL COMMENT 'mảng {src, alt}',
  inspection       JSON NOT NULL COMMENT 'mảng {label, note}',
  sort_order       INT NOT NULL DEFAULT 0,
  UNIQUE KEY uq_variants_sku (sku),
  UNIQUE KEY uq_variants_condition (product_id, item_condition),
  CONSTRAINT fk_variants_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE variant_store_stock (
  variant_id INT UNSIGNED NOT NULL,
  store_id   VARCHAR(40)  NOT NULL COMMENT 'id trong src/content/site.ts',
  qty        INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (variant_id, store_id),
  CONSTRAINT fk_store_stock_variant FOREIGN KEY (variant_id) REFERENCES product_variants (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE product_videos (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  product_id  INT UNSIGNED NOT NULL,
  youtube_id  VARCHAR(20)  NOT NULL,
  title       VARCHAR(160) NOT NULL,
  duration    VARCHAR(16)  NOT NULL COMMENT 'ISO 8601, ví dụ PT2M45S',
  upload_date DATE NOT NULL,
  sort_order  INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_videos_product FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE coupons (
  code         VARCHAR(32) NOT NULL PRIMARY KEY COMMENT 'viết hoa',
  type         ENUM('percent','amount') NOT NULL,
  value        BIGINT UNSIGNED NOT NULL,
  min_subtotal BIGINT UNSIGNED NOT NULL DEFAULT 0,
  expires_at   DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE orders (
  id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  code             VARCHAR(20)  NOT NULL,
  status           ENUM('moi','da-xac-nhan','dang-giao','hoan-tat','da-huy') NOT NULL DEFAULT 'moi',
  customer_name    VARCHAR(100) NOT NULL,
  customer_phone   VARCHAR(15)  NOT NULL,
  address          VARCHAR(300) NULL,
  province         VARCHAR(60)  NOT NULL,
  note             VARCHAR(500) NULL,
  method           ENUM('delivery','pickup') NOT NULL,
  store_id         VARCHAR(40)  NULL,
  payment          ENUM('cod','bank') NOT NULL,
  invoice_company  VARCHAR(200) NULL,
  invoice_tax_code VARCHAR(14)  NULL,
  subtotal         BIGINT UNSIGNED NOT NULL,
  discount         BIGINT UNSIGNED NOT NULL DEFAULT 0,
  coupon_code      VARCHAR(32)  NULL,
  total            BIGINT UNSIGNED NOT NULL,
  created_at       DATETIME NOT NULL,
  UNIQUE KEY uq_orders_code (code),
  KEY ix_orders_phone (customer_phone),
  KEY ix_orders_status (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Chép lại tên và giá lúc đặt, nên sửa hay xoá sản phẩm không làm đổi đơn cũ
CREATE TABLE order_items (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id   BIGINT UNSIGNED NOT NULL,
  sku        VARCHAR(64)  NOT NULL,
  name       VARCHAR(200) NOT NULL,
  qty        INT UNSIGNED NOT NULL,
  unit_price BIGINT UNSIGNED NOT NULL,
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE quote_requests (
  id          CHAR(36) NOT NULL PRIMARY KEY,
  kind        ENUM('bao-gia','goi-lai','thu-mua') NOT NULL,
  status      ENUM('moi','da-goi','chot','bo') NOT NULL DEFAULT 'moi',
  phone       VARCHAR(15)   NOT NULL,
  name        VARCHAR(100)  NULL,
  phase       VARCHAR(20)   NULL,
  capacity    VARCHAR(60)   NULL,
  province    VARCHAR(60)   NULL,
  product_sku VARCHAR(64)   NULL,
  note        VARCHAR(1000) NULL,
  source      VARCHAR(500)  NULL COMMENT 'đường dẫn kèm gclid/utm',
  created_at  DATETIME NOT NULL,
  KEY ix_quotes_status (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
