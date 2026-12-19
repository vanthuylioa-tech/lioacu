import { oldCategories, oldProducts } from "@/content/redirects";

/** Trả về đường dẫn mới nếu `pathname` là URL của web WordPress cũ. */
export function resolveOldUrl(pathname: string): string | null {
  let path: string;
  try {
    path = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const segments = path.split("/").filter(Boolean);
  const last = (segments.at(-1) ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .replace(/^-+|-+$/g, "");

  if (segments[0] === "san-pham" && segments.length === 2) {
    return Object.hasOwn(oldProducts, last) ? oldProducts[last] : null;
  }
  if (segments[0] === "product-category") {
    return Object.hasOwn(oldCategories, last) ? oldCategories[last] : "/";
  }
  return null;
}
