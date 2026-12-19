import { buildMerchantFeed } from "@/lib/merchant-feed";
import { db } from "@/server/repositories";

export const revalidate = 600;

export async function GET() {
  return new Response(buildMerchantFeed(await db.catalog.listProducts()), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
