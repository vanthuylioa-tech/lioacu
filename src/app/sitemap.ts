import type { MetadataRoute } from "next";
import { categories } from "@/content/categories";
import { policies } from "@/content/policies";
import { site } from "@/content/site";
import { getCategoryListing } from "@/server/catalog";
import { db } from "@/server/repositories";

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await db.catalog.listProducts();
  const filled = await Promise.all(categories.map(async (c) => ((await getCategoryListing(c.slug)).length > 0 ? c : null)));
  const paths = [
    "",
    ...filled.flatMap((c) => (c ? [`/${c.slug}`] : [])),
    ...products.map((p) => `/san-pham/${p.slug}`),
    "/cua-hang",
    "/chon-cong-suat",
    "/sua-chua-on-ap",
    "/thu-mua-may-cu",
    "/bao-gia",
    ...policies.map((p) => `/chinh-sach/${p.slug}`),
  ];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
