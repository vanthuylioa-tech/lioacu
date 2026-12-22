import type { Metadata } from "next";
import Link from "next/link";
import { IconArt } from "@/components/layout/page-hero";
import { SimplePage } from "@/components/layout/simple-page";
import { JsonLd } from "@/components/ui/json-ld";
import { shippingText, vatText } from "@/content/site";
import { conditions } from "@/lib/conditions";
import { formatVnd } from "@/lib/format";
import { groupPriceList } from "@/lib/price-list";
import { priceListSchema } from "@/lib/structured-data";
import { getListing } from "@/server/catalog";

/** Đọc MySQL mỗi lần mở: máy build không nối được MySQL nên không dựng sẵn được */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bảng giá ổn áp LIOA cũ, mới tồn kho",
  description:
    "Bảng giá ổn áp, biến áp LIOA cũ và mới tồn kho đang có hàng: giá từng máy theo tình trạng, cập nhật theo kho.",
  alternates: { canonical: "/bang-gia", types: { "text/markdown": "/bang-gia.md" } },
};

export default async function PriceListPage() {
  const groups = groupPriceList(await getListing());
  const items = groups.flatMap((g) => g.items);

  return (
    <SimplePage
      title="Bảng giá ổn áp LIOA"
      href="/bang-gia"
      art={<IconArt name="tag" />}
      intro={`Giá từng máy đang có hàng, tính bằng đồng Việt Nam. ${vatText}. ${shippingText}. Máy cũ mỗi loại số lượng ít; nhân viên xác nhận lại giá và tình trạng khi chốt đơn.`}
    >
      {groups.length === 0 && (
        <p className="rounded-[18px] border border-line bg-white p-6 text-body">Bảng giá đang cập nhật. Gọi hotline để hỏi giá.</p>
      )}
      {groups.map(({ category, items }) => (
        <section key={category.slug} className="overflow-hidden rounded-[18px] border border-line bg-white shadow-card">
          <h2 className="px-4 py-3.5 text-xl font-extrabold lg:text-2xl">
            <Link href={`/${category.slug}`} className="no-underline hover:underline">
              {category.name}
            </Link>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[14px] leading-5 lg:text-[15px]">
              <thead className="bg-mist text-[13px] text-body">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Máy</th>
                  <th className="px-4 py-2.5 font-semibold max-md:hidden">Tình trạng</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((item) => (
                  <tr key={item.sku}>
                    <td className="px-4 py-2.5">
                      <Link href={item.href} className="font-semibold text-ink">
                        {item.name}
                      </Link>
                      <span className="block text-[13px] text-body md:hidden">{conditions[item.condition].short}</span>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-body max-md:hidden">{conditions[item.condition].short}</td>
                    <td className="px-4 py-2.5 text-right font-extrabold whitespace-nowrap text-action tabular-nums">
                      {formatVnd(item.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      <JsonLd data={priceListSchema(items, "Bảng giá ổn áp LIOA Cũ", "/bang-gia")} />
    </SimplePage>
  );
}
