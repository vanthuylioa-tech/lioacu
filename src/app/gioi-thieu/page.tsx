import type { Metadata } from "next";
import Link from "next/link";
import { IconArt } from "@/components/layout/page-hero";
import { SimplePage } from "@/components/layout/simple-page";
import { TextSections } from "@/components/layout/text-sections";
import { about } from "@/content/about";

export const metadata: Metadata = {
  title: { absolute: about.title },
  description: about.intro,
  alternates: { canonical: "/gioi-thieu", types: { "text/markdown": "/gioi-thieu.md" } },
};

export default function AboutPage() {
  return (
    <SimplePage title={about.title} href="/gioi-thieu" intro={about.intro} art={<IconArt name="award" />}>
      <TextSections sections={about.sections} />
      <p className="flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-bold">
        <Link href="/cua-hang">Cửa hàng & liên hệ</Link>
        <Link href="/bang-gia">Bảng giá</Link>
        <Link href="/chinh-sach/dieu-khoan">Điều khoản mua hàng</Link>
        <Link href="/chinh-sach/bao-hanh">Chính sách bảo hành</Link>
      </p>
    </SimplePage>
  );
}
