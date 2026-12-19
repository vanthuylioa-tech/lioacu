import type { Metadata } from "next";
import { SimplePage } from "@/components/layout/simple-page";
import { CallLink, ZaloLink } from "@/components/ui/contact-links";
import { JsonLd } from "@/components/ui/json-ld";
import { StoreCards } from "@/components/ui/store-cards";
import { site } from "@/content/site";
import { localBusinessSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Cửa hàng & liên hệ",
  description: "3 cửa hàng LIOA Nhật Linh tại Hà Nội: Hà Đông, 1031 Giải Phóng, KĐT Thanh Hà. Mở cửa tất cả các ngày.",
  alternates: { canonical: "/cua-hang" },
};

export default function StoresPage() {
  return (
    <SimplePage
      title="Cửa hàng & liên hệ"
      href="/cua-hang"
      intro="Mở cửa tất cả các ngày. Gọi trước để chúng tôi chuẩn bị sẵn máy và cắm tải cho bạn xem."
    >
      <StoreCards className="grid gap-3 lg:grid-cols-3" />
      <section className="flex flex-col gap-3 rounded-[18px] bg-navy p-5 text-white md:flex-row md:items-center md:justify-between lg:p-7">
        <span className="text-lg font-bold">
          {site.hotline.display} · {site.hotline2.display}
        </span>
        <span className="flex gap-2.5">
          <CallLink placement="stores" className="btn h-12 bg-action text-white">Gọi ngay</CallLink>
          <ZaloLink placement="stores" className="btn h-12 bg-zalo text-white" />
        </span>
      </section>
      <JsonLd data={localBusinessSchema()} />
    </SimplePage>
  );
}
