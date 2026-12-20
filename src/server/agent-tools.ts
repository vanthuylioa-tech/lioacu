import "server-only";
import { categories } from "@/content/categories";
import { site } from "@/content/site";
import { agentTools, categorySlugs, conditionIds } from "@/lib/agent-tool-defs";
import { conditions } from "@/lib/conditions";
import type { ConditionId } from "@/lib/types";
import { getListing, searchListing } from "./catalog";
import { pageMarkdown } from "./markdown";

/**
 * Công cụ chỉ đọc cho trợ lý AI, dùng ở máy chủ MCP (/mcp). Không có công cụ gửi đơn hay form:
 * đặt máy vẫn qua hotline, Zalo hoặc trang web để người thật xác nhận.
 */

export { agentTools };

export class ToolInputError extends Error {}

const num = (value: unknown, field: string) => {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "number" || !Number.isFinite(value)) throw new ToolInputError(`${field} phải là số`);
  return value;
};

async function searchProducts(args: Record<string, unknown>) {
  const query = typeof args.query === "string" ? args.query.trim().slice(0, 100) : "";
  const category = args.category;
  if (category !== undefined && !categorySlugs.includes(category as string)) throw new ToolInputError("category không hợp lệ");
  const condition = args.condition;
  if (condition !== undefined && !conditionIds.includes(condition as ConditionId)) {
    throw new ToolInputError("condition không hợp lệ");
  }
  const phase = num(args.phase, "phase");
  const minKva = num(args.min_kva, "min_kva");
  const maxKva = num(args.max_kva, "max_kva");
  const maxPrice = num(args.max_price, "max_price");
  const limit = Math.min(50, Math.max(1, Math.floor(num(args.limit, "limit") ?? 20)));
  const clearanceOnly = categories.find((c) => c.slug === category)?.clearanceOnly;

  const items = (query ? await searchListing(query) : await getListing())
    .filter((i) => i.stock !== 0)
    .filter((i) => !category || (clearanceOnly ? i.clearance : i.categorySlug === category))
    .filter((i) => !condition || i.condition === condition)
    .filter((i) => phase === undefined || i.phase === phase)
    .filter((i) => minKva === undefined || (i.kva ?? 0) >= minKva)
    .filter((i) => maxKva === undefined || (i.kva ?? Infinity) <= maxKva)
    .filter((i) => maxPrice === undefined || i.price <= maxPrice)
    .sort((a, b) => a.price - b.price);

  return {
    total: items.length,
    currency: "VND",
    results: items.slice(0, limit).map((i) => ({
      name: i.name,
      slug: i.href.split("/san-pham/")[1].split("?")[0],
      url: `${site.url}${i.href}`,
      condition: conditions[i.condition].label,
      price: i.price,
      compare_at_price: i.compareAtPrice,
      clearance: i.clearance,
      brand: i.brand,
      model: i.model,
      phase: i.phase,
      kva: i.kva,
      input_voltage: i.inputMin && i.inputMax ? `${i.inputMin}-${i.inputMax}V` : null,
    })),
  };
}

/** Chạy công cụ; trả về chữ (JSON hoặc Markdown) để đưa thẳng cho mô hình */
export async function callAgentTool(name: string, args: Record<string, unknown>): Promise<string> {
  if (name === "search_products") return JSON.stringify(await searchProducts(args));
  if (name === "get_product") {
    if (typeof args.slug !== "string" || !args.slug.trim()) throw new ToolInputError("Thiếu slug");
    const slug = args.slug.trim().replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop() ?? "";
    const markdown = slug ? await pageMarkdown(`/san-pham/${slug}`) : null;
    if (!markdown) throw new ToolInputError(`Không tìm thấy máy "${slug}". Dùng search_products để lấy slug đúng.`);
    return markdown;
  }
  if (name === "get_shop_info") {
    const pages = await Promise.all(
      ["/gioi-thieu", "/chinh-sach/bao-hanh", "/chinh-sach/giao-hang-lap-dat", "/chinh-sach/dieu-khoan"].map(pageMarkdown),
    );
    return pages.filter(Boolean).join("\n\n---\n\n");
  }
  throw new ToolInputError(`Không có công cụ ${name}`);
}
