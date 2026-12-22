import "server-only";
import { about } from "@/content/about";
import { categories, getCategory } from "@/content/categories";
import { homeFaq } from "@/content/faq";
import { policies } from "@/content/policies";
import { shippingText, site, storeAddress, vatText, warrantyText } from "@/content/site";
import { conditions } from "@/lib/conditions";
import { formatInputRange, formatKva, formatVnd } from "@/lib/format";
import { groupPriceList } from "@/lib/price-list";
import type { ListingItem, Product } from "@/lib/types";
import { getCategoryListing, getListing, getProduct } from "./catalog";

/**
 * Bản Markdown của các trang chính, cho trợ lý AI (gửi Accept: text/markdown, hoặc mở /index.md,
 * /bang-gia.md, /san-pham/<slug>.md…). Nhẹ hơn HTML nhiều lần và có đủ giá.
 */

const abs = (path: string) => new URL(path, site.url).toString();
/** Ký tự | và xuống dòng làm vỡ bảng Markdown */
const cell = (text: string) => text.replace(/\|/g, "/").replace(/\s+/g, " ").trim();

function sections(list: { heading: string; body: string[] }[]) {
  return list.map((s) => `## ${s.heading}\n\n${s.body.join("\n\n")}`).join("\n\n");
}

function priceTable(items: ListingItem[]) {
  return [
    "| Máy | Tình trạng | Giá |",
    "| --- | --- | ---: |",
    ...items.map(
      (i) => `| [${cell(i.name)}](${abs(i.href)}) | ${conditions[i.condition].short} | ${formatVnd(i.price)} |`,
    ),
  ].join("\n");
}

const contact = () =>
  [
    `- Hotline: ${site.hotline.display} (${site.hotline.tel}), ${site.hotline2.display}`,
    `- Zalo: ${site.zaloUrl}`,
    ...site.stores.map((s) => `- Cửa hàng ${s.name}: ${storeAddress(s)}`),
  ].join("\n");

const footerLinks = () =>
  [
    "## Trang khác",
    "",
    `- [Bảng giá](${abs("/bang-gia")})`,
    `- [Giới thiệu](${abs("/gioi-thieu")})`,
    `- [Cửa hàng & liên hệ](${abs("/cua-hang")})`,
    ...policies.map((p) => `- [${p.title}](${abs(`/chinh-sach/${p.slug}`)})`),
  ].join("\n");

async function home() {
  const groups = groupPriceList(await getListing());
  return [
    `# ${site.name}: ổn áp LIOA chính hãng, giá thanh lý`,
    `> ${site.description}`,
    `Do ${site.legalName} vận hành. Giá tính bằng đồng Việt Nam (VND). ${vatText}. ${shippingText}. ${warrantyText}.`,
    "## Liên hệ",
    contact(),
    "## Danh mục và giá thấp nhất",
    groups.length === 0
      ? "Danh sách máy đang cập nhật. Gọi hotline để hỏi hàng."
      : groups
      .map(
        ({ category, items }) =>
          `- [${category.name}](${abs(`/${category.slug}`)}): ${items.length} máy, từ ${formatVnd(Math.min(...items.map((i) => i.price)))}`,
      )
      .join("\n"),
    "## Dịch vụ",
    [
      `- [Sửa chữa ổn áp](${abs("/sua-chua-on-ap")})`,
      `- [Thu mua, đổi ổn áp cũ](${abs("/thu-mua-may-cu")})`,
      `- [Tính công suất ổn áp cần dùng](${abs("/chon-cong-suat")})`,
      `- [Gửi yêu cầu báo giá](${abs("/bao-gia")})`,
    ].join("\n"),
    `## Bảng giá máy đang có hàng`,
    groups.length === 0
      ? `Xem [bảng giá](${abs("/bang-gia")}).`
      : groups.map(({ category, items }) => `### ${category.name}\n\n${priceTable(items)}`).join("\n\n"),
    "## Câu hỏi thường gặp",
    homeFaq.map((f) => `### ${f.question}\n\n${f.answer}`).join("\n\n"),
    footerLinks(),
  ].join("\n\n");
}

async function priceList() {
  const groups = groupPriceList(await getListing());
  return [
    "# Bảng giá ổn áp LIOA Cũ",
    `> Giá từng máy đang có hàng, tính bằng đồng Việt Nam. ${vatText}. Máy cũ mỗi loại số lượng ít; giá và tình trạng được xác nhận lại khi chốt đơn.`,
    ...groups.map(({ category, items }) => `## ${category.name}\n\n${priceTable(items)}`),
    "## Liên hệ",
    contact(),
  ].join("\n\n");
}

async function category(slug: string) {
  const found = getCategory(slug);
  if (!found) return null;
  const items = (await getCategoryListing(slug)).filter((i) => i.stock !== 0);
  return [
    `# ${found.name}`,
    `> ${found.description}`,
    items.length > 0 ? priceTable(items) : "Danh mục đang cập nhật trên web. Gọi hotline để hỏi hàng.",
    ...(found.guide ? [`## ${found.guide.title}`, found.guide.body.join("\n\n")] : []),
    "## Liên hệ",
    contact(),
  ].join("\n\n");
}

function productMd(p: Product) {
  const specs = [
    ["Model", p.model],
    ["Hãng", p.brand],
    ["Dòng", p.series],
    ["Số pha", p.phase && `${p.phase} pha`],
    ["Công suất", p.kva && formatKva(p.kva)],
    ["Điện áp vào", formatInputRange(p.inputMin, p.inputMax)],
    ["Điện áp ra", p.output],
    ["Dây quấn", p.winding],
    ["Kích thước", p.dimensions],
    ["Khối lượng", p.weightKg && `${p.weightKg} kg`],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  const body = p.body.map((b) =>
    b.type === "heading" ? `### ${b.text}` : b.type === "list" ? b.items.map((i) => `- ${i}`).join("\n") : b.text,
  );
  return [
    `# ${p.name}`,
    `> ${p.headline}`,
    "## Giá theo tình trạng",
    [
      "| Tình trạng | Giá | Còn hàng |",
      "| --- | ---: | --- |",
      ...p.variants.map(
        (v) =>
          `| [${conditions[v.condition].label}](${abs(`/san-pham/${p.slug}?tinh-trang=${v.condition}`)}) | ${formatVnd(v.price)} | ${v.stock === 0 ? "Hết" : "Còn"} |`,
      ),
    ].join("\n"),
    "## Thông số",
    specs.map(([k, v]) => `- ${k}: ${v}`).join("\n"),
    ...(p.highlights.length > 0 ? ["## Điểm nổi bật", p.highlights.map((h) => `- ${h}`).join("\n")] : []),
    ...(p.suitableFor.length > 0 ? ["## Phù hợp cho", p.suitableFor.map((h) => `- ${h}`).join("\n")] : []),
    ...(p.description ? ["## Mô tả", p.description] : []),
    ...body,
    "## Liên hệ đặt máy",
    contact(),
  ].join("\n\n");
}

/** Đường dẫn trang (không có .md) → Markdown, hoặc null nếu trang đó chưa có bản Markdown */
export async function pageMarkdown(path: string): Promise<string | null> {
  const clean = `/${path.replace(/^\/+|\/+$/g, "")}`;
  if (clean === "/" || clean === "/index") return home();
  if (clean === "/bang-gia") return priceList();
  if (clean === "/gioi-thieu") return [`# ${about.title}`, `> ${about.intro}`, sections(about.sections), footerLinks()].join("\n\n");
  if (clean === "/cua-hang") return ["# Cửa hàng & liên hệ", "> Mở cửa tất cả các ngày trong tuần.", contact()].join("\n\n");
  const policy = clean.match(/^\/chinh-sach\/([\w-]+)$/);
  if (policy) {
    const found = policies.find((p) => p.slug === policy[1]);
    return found ? [`# ${found.title}`, sections(found.sections)].join("\n\n") : null;
  }
  const product = clean.match(/^\/san-pham\/([^/]+)$/);
  if (product) {
    const found = await getProduct(decodeURIComponent(product[1]));
    return found ? productMd(found) : null;
  }
  const slug = clean.slice(1);
  if (categories.some((c) => c.slug === slug)) return category(slug);
  return null;
}
