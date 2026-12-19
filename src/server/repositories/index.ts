import "server-only";
import { localRepositories } from "./local";
import { mysqlConfigured, mysqlRepositories } from "./mysql";
import type { Repositories } from "./types";

/**
 * Điểm duy nhất quyết định dữ liệu lấy từ đâu: có DATABASE_URL (hoặc DB_HOST) thì dùng MySQL,
 * không có thì dùng bản tạm (sản phẩm từ src/content/catalog.json, đơn ghi vào .data/).
 * Trang, API, sitemap và feed đều đi qua đây.
 */
export const db: Repositories = mysqlConfigured() ? mysqlRepositories : localRepositories;
export { ReadOnlyStoreError, StockConflictError } from "./types";
