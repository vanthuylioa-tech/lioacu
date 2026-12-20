import { site } from "@/content/site";
import { pageMarkdown } from "@/server/markdown";

/**
 * Bản Markdown của trang. Không mở trực tiếp: middleware chuyển /index.md, /<trang>.md và
 * yêu cầu có Accept: text/markdown về đây.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const path = `/${((await params).path ?? []).join("/")}`;
  const markdown = await pageMarkdown(path);
  const canonical = `${site.url}${path === "/" || path === "/index" ? "" : path}`;
  if (markdown === null) {
    return new Response("# Không tìm thấy trang\n", {
      status: 404,
      headers: { "Content-Type": "text/markdown; charset=utf-8" },
    });
  }
  return new Response(`${markdown}\n`, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      // Không để CDN giữ bản Markdown rồi trả nhầm cho người xem bằng trình duyệt
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
      Link: `<${canonical}>; rel="canonical"`,
    },
  });
}
