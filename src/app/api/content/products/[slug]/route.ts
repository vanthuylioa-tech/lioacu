import { checkContentKey } from "@/server/content-api";
import { fail, ok } from "@/server/http";
import { db } from "@/server/repositories";

/** GET /api/content/products/<slug> — cả sản phẩm đang ẩn, cho `npm run media -- --api <slug>` dựng 3D và video */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = checkContentKey(request);
  if (denied) return denied;
  const found = await db.admin.getProductForEdit((await params).slug);
  return found ? ok({ ...found.product, published: found.published }) : fail(404, "Không có sản phẩm này");
}
