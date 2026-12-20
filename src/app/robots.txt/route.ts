import { site } from "@/content/site";

/**
 * Viết tay thay cho robots.ts vì Next chưa hỗ trợ dòng Content-Signal (contentsignals.org):
 * cho tìm kiếm và cho trợ lý AI đọc để trả lời, không cho lấy nội dung đi huấn luyện mô hình.
 */
export function GET() {
  const body = [
    "User-Agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no",
    "Allow: /",
    "Disallow: /api/",
    "Disallow: /quan-tri",
    "",
    `Sitemap: ${site.url}/sitemap.xml`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
