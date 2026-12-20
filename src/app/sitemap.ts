import type { MetadataRoute } from "next";
import { categories } from "@/content/categories";
import { policies } from "@/content/policies";
import { site } from "@/content/site";
import { getCategoryListing } from "@/server/catalog";
import { db } from "@/server/repositories";

/** Đọc MySQL mỗi lần mở: máy build không nối được MySQL nên không dựng sẵn được */
export const dynamic = "force-dynamic";

const latest = (...dates: (string | null | undefined)[]) =>
  dates.filter((d): d is string => Boolean(d)).sort().at(-1) ?? new Date().toISOString();

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await db.catalog.listProducts();
  const built = process.env.BUILD_TIME;
  /** Trang có danh sách máy đổi khi máy bất kỳ đổi */
  const catalogChanged = latest(built, ...products.map((p) => p.updatedAt));
  const filled = await Promise.all(categories.map(async (c) => ((await getCategoryListing(c.slug)).length > 0 ? c : null)));
  const entries: [string, string][] = [
    ["", catalogChanged],
    ["/bang-gia", catalogChanged],
    ...filled.flatMap((c): [string, string][] => {
      if (!c) return [];
      const inCategory = products.filter((p) => c.clearanceOnly || p.categorySlug === c.slug);
      return [[`/${c.slug}`, latest(built, ...inCategory.map((p) => p.updatedAt))]];
    }),
    ...products.map((p): [string, string] => [`/san-pham/${p.slug}`, latest(p.updatedAt ?? built)]),
    ...["/gioi-thieu", "/cua-hang", "/chon-cong-suat", "/sua-chua-on-ap", "/thu-mua-may-cu", "/bao-gia"].map(
      (path): [string, string] => [path, latest(built)],
    ),
    ...policies.map((p): [string, string] => [`/chinh-sach/${p.slug}`, latest(built)]),
  ];
  return entries.map(([path, lastModified]) => ({ url: `${site.url}${path}`, lastModified }));
}
