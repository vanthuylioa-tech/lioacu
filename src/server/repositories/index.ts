import "server-only";
import { localRepositories } from "./local";
import type { Repositories } from "./types";

/**
 * Điểm duy nhất quyết định dữ liệu lấy từ đâu.
 *
 * Nối MySQL:
 *  1. Chạy db/schema.sql.
 *  2. Viết ./mysql.ts export `mysqlRepositories: Repositories` (cùng interface trong ./types.ts).
 *  3. Đổi dòng dưới thành `mysqlRepositories`.
 * Trang, API, sitemap và feed đều đi qua đây nên không phải sửa gì thêm.
 */
export const db: Repositories = localRepositories;
