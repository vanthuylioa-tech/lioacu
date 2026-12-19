import "server-only";
import { localRepositories } from "./local";
import { mysqlConfigured, mysqlRepositories } from "./mysql";
import type { Repositories } from "./types";

/**
 * Điểm duy nhất quyết định dữ liệu lấy từ đâu: có DATABASE_URL (hoặc DB_HOST) thì dùng MySQL,
 * không có thì dùng bản tạm (sản phẩm từ src/content/catalog.json, đơn ghi vào .data/).
 * Trang, API, sitemap và feed đều đi qua đây.
 *
 * Lúc `next build` luôn dùng bản tạm: máy build của Hostinger không được nối tới MySQL (chỉ app
 * đang chạy mới được). Trang dựng sẵn lúc build lấy từ catalog.json, rồi tự làm mới từ MySQL
 * theo `revalidate` (10 phút) hoặc ngay khi lưu trong trang quản trị.
 */
const building = process.env.NEXT_PHASE === "phase-production-build";
export const db: Repositories = mysqlConfigured() && !building ? mysqlRepositories : localRepositories;
export { ReadOnlyStoreError, StockConflictError } from "./types";
