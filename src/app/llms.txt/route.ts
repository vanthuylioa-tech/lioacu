import { categories } from "@/content/categories";
import { policies } from "@/content/policies";
import { shippingText, site, storeAddress, vatText, warrantyText } from "@/content/site";

/** llms.txt (llmstxt.org): tóm tắt web cho trợ lý AI, trỏ tới bản Markdown của từng trang */
export function GET() {
  const abs = (path: string) => `${site.url}${path}`;
  const body = [
    `# ${site.name}`,
    "",
    `> ${site.description} Do ${site.legalName} vận hành; giá tính bằng đồng Việt Nam. ${vatText}. ${shippingText}. ${warrantyText}.`,
    "",
    `Hotline ${site.hotline.display} (${site.hotline.tel}), ${site.hotline2.display}. Zalo: ${site.zaloUrl}.`,
    ...site.stores.map((s) => `Cửa hàng ${s.name}: ${storeAddress(s)}.`),
    "",
    "Mọi trang dưới đây có bản Markdown: thêm .md vào cuối đường dẫn (trang chủ là /index.md) hoặc gửi kèm Accept: text/markdown.",
    "",
    "## Sản phẩm và giá",
    "",
    `- [Trang chủ](${abs("/index.md")}): danh mục, giá thấp nhất và bảng giá máy đang có hàng`,
    `- [Bảng giá](${abs("/bang-gia.md")}): giá từng máy theo tình trạng (mới tồn kho, siêu lướt, loại A, loại B)`,
    ...categories.map((c) => `- [${c.name}](${abs(`/${c.slug}.md`)}): ${c.description}`),
    "",
    "## Dịch vụ",
    "",
    `- [Sửa chữa ổn áp](${abs("/sua-chua-on-ap")}): sửa ổn áp LIOA, Standa 1 pha và 3 pha, báo giá trước khi sửa`,
    `- [Thu mua máy cũ](${abs("/thu-mua-may-cu")}): thu mua, đổi ổn áp cũ trừ tiền vào máy mới`,
    `- [Chọn công suất](${abs("/chon-cong-suat")}): tính số kVA cần dùng theo thiết bị`,
    "",
    "## Về cửa hàng",
    "",
    `- [Giới thiệu](${abs("/gioi-thieu.md")})`,
    `- [Cửa hàng & liên hệ](${abs("/cua-hang.md")})`,
    ...policies.map((p) => `- [${p.title}](${abs(`/chinh-sach/${p.slug}.md`)})`),
    "",
    "## Dữ liệu cho máy",
    "",
    `- [MCP server](${abs("/mcp")}): công cụ tìm máy, xem giá và thông số (chỉ đọc, không cần đăng nhập)`,
    `- [Danh sách sản phẩm (Google Merchant)](${abs("/merchant-feed.xml")})`,
    `- [Sitemap](${abs("/sitemap.xml")})`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
