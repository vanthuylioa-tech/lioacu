import { categories } from "@/content/categories";
import { conditions } from "./conditions";
import type { ConditionId } from "./types";

/** Mô tả công cụ cho trợ lý AI: dùng chung cho máy chủ MCP (/mcp) và WebMCP trong trình duyệt */

export const conditionIds = Object.keys(conditions) as ConditionId[];
export const categorySlugs = categories.map((c) => c.slug);

export const agentTools = [
  {
    name: "search_products",
    title: "Tìm ổn áp, biến áp",
    description:
      "Tìm máy đang bán ở LIOA Cũ (ổn áp, biến áp LIOA mới tồn kho, siêu lướt, đã qua sử dụng). Trả về tên, tình trạng, giá (VND), công suất và đường dẫn. Mọi tham số đều không bắt buộc.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Từ khoá, ví dụ \"DRI 10kVA\", \"3 pha\", \"Standa\"" },
        category: { type: "string", enum: categorySlugs, description: "Danh mục" },
        phase: { type: "integer", enum: [1, 3], description: "Số pha" },
        min_kva: { type: "number", description: "Công suất nhỏ nhất (kVA)" },
        max_kva: { type: "number", description: "Công suất lớn nhất (kVA)" },
        max_price: { type: "number", description: "Giá cao nhất (VND)" },
        condition: { type: "string", enum: conditionIds, description: "Tình trạng máy" },
        limit: { type: "integer", minimum: 1, maximum: 50, description: "Số kết quả, mặc định 20" },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_product",
    title: "Xem chi tiết máy",
    description:
      "Thông số, giá theo từng tình trạng, còn hàng hay không và bài mô tả của một máy (Markdown). Nhận slug hoặc đường dẫn lấy từ search_products.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string", description: "Slug hoặc URL trang sản phẩm" } },
      required: ["slug"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_shop_info",
    title: "Thông tin cửa hàng",
    description:
      "Giới thiệu, địa chỉ 3 cửa hàng tại Hà Nội, hotline, Zalo, và chính sách bảo hành, giao hàng, điều khoản mua hàng (Markdown).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
] as const;
