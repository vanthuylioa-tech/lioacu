import { categories } from "@/content/categories";

/** Trang có bản Markdown (src/server/markdown.ts). Middleware chạy ở edge nên tách riêng, không đụng MySQL. */
export function hasMarkdown(path: string) {
  return (
    path === "/" ||
    path === "/index" ||
    ["/bang-gia", "/gioi-thieu", "/cua-hang"].includes(path) ||
    /^\/chinh-sach\/[\w-]+$/.test(path) ||
    /^\/san-pham\/[^/]+$/.test(path) ||
    categories.some((c) => path === `/${c.slug}`)
  );
}

/** Có ưu tiên Markdown hơn HTML không: "text/markdown" có mặt và q không thấp hơn text/html */
export function prefersMarkdown(accept: string | null) {
  if (!accept) return false;
  const q = (type: string) => {
    const part = accept
      .split(",")
      .map((p) => p.trim().toLowerCase())
      .find((p) => p.split(";")[0].trim() === type);
    if (!part) return -1;
    const match = part.match(/;\s*q=([\d.]+)/);
    return match ? Number(match[1]) : 1;
  };
  const md = q("text/markdown");
  return md > 0 && md >= q("text/html");
}
