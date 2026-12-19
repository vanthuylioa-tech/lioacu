import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ShopShell } from "@/components/layout/shop-shell";
import { BuyBox } from "@/components/product/buy-box";
import { Gallery } from "@/components/product/gallery";
import { Inspection } from "@/components/product/inspection";
import { ProductBody } from "@/components/product/product-body";
import { ProductBottomBar, SectionNav } from "@/components/product/product-bars";
import { ProductCard } from "@/components/product/product-card";
import { VariantProvider } from "@/components/product/variant-context";
import { VideoPanel } from "@/components/product/video-panel";
import { Viewer3D } from "@/components/product/viewer-3d";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { FaqList } from "@/components/ui/faq-list";
import { Icon } from "@/components/ui/icons";
import { JsonLd } from "@/components/ui/json-ld";
import { getCategory } from "@/content/categories";
import { onePhaseFaq, threePhaseFaq } from "@/content/faq";
import { shippingText, site, warrantyText } from "@/content/site";
import { formatInputRange, formatKva, formatVnd } from "@/lib/format";
import { productSchema, videoSchemas } from "@/lib/structured-data";
import { getProduct, getRelated } from "@/server/catalog";
import { db } from "@/server/repositories";

export const revalidate = 600;

interface Props {
  params: Promise<{ slug: string }>;
}

const loadProduct = cache(getProduct);

export async function generateStaticParams() {
  return (await db.catalog.listProducts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await loadProduct((await params).slug);
  if (!product) return {};
  const from = Math.min(...product.variants.map((v) => v.price));
  const description = `${product.headline}. Giá từ ${formatVnd(from)}, đã test tải, xem máy tại 3 cửa hàng Hà Nội.`;
  return {
    title: product.headline,
    description,
    alternates: { canonical: `/san-pham/${product.slug}` },
    openGraph: { title: product.headline, description, images: product.variants[0]?.images[0]?.src },
  };
}

const sections = [
  { id: "thong-so", label: "Thông số" },
  { id: "kiem-dinh", label: "Kiểm định" },
  { id: "bao-hanh", label: "Bảo hành" },
  { id: "hoi-dap", label: "Hỏi đáp" },
];

export default async function ProductPage({ params }: Props) {
  const product = await loadProduct((await params).slug);
  if (!product || product.variants.length === 0) notFound();

  const related = await getRelated(product);
  const category = getCategory(product.categorySlug);
  const specs = [
    ["Công suất", product.kva && formatKva(product.kva)],
    ["Số pha", product.phase && `${product.phase} pha`],
    ["Điện áp vào", formatInputRange(product.inputMin, product.inputMax)],
    ["Điện áp ra", product.output],
    ["Cuộn dây", product.winding],
    ["Kích thước", product.dimensions],
    ["Trọng lượng", product.weightKg && `${product.weightKg}kg`],
    ["Thương hiệu", product.brand],
    ["Mã máy", product.model],
  ].filter((row): row is [string, string] => !!row[1]);
  const heading = "text-[22px] leading-[30px] font-bold lg:text-[28px] lg:leading-9";

  return (
    <VariantProvider product={product}>
      <ShopShell mobileHeader={{ kind: "none" }} bottomBar={<ProductBottomBar />}>
        <main>
          <div className="container-page flex flex-col gap-4 pb-8 md:py-5 lg:gap-6 lg:pb-12">
            <Breadcrumb
              className="max-md:hidden"
              items={[
                ...(category ? [{ name: category.name, href: `/${category.slug}` }] : []),
                { name: product.name, href: `/san-pham/${product.slug}` },
              ]}
            />
            <div className="grid items-start gap-5 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
              <Gallery />
              <BuyBox />
            </div>
            <div className="grid gap-4 lg:mt-4 lg:grid-cols-2 lg:gap-6">
              <Viewer3D product={product} />
              <VideoPanel videos={product.videos} />
            </div>
          </div>

          <SectionNav sections={sections} />

          <div className="container-page flex flex-col gap-10 py-8 lg:gap-14 lg:py-12">
            <section id="thong-so" className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:gap-8">
              <div className="flex flex-col gap-4">
                <h2 className={heading}>Thông số kỹ thuật</h2>
                <dl className="overflow-hidden rounded-[18px] border border-line bg-white">
                  {specs.map(([label, value]) => (
                    <div
                      key={label}
                      className="grid min-h-12 grid-cols-[130px_1fr] items-center gap-3 border-b border-line px-4 py-2.5 text-[15px] last:border-0 lg:grid-cols-[200px_1fr] lg:px-5"
                    >
                      <dt className="text-body">{label}</dt>
                      <dd className="font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="flex flex-col gap-4">
                {product.suitableFor.length > 0 && (
                  <>
                    <h2 className={heading}>Phù hợp cho</h2>
                    <ul className="flex flex-col gap-3 rounded-[18px] border border-line bg-white p-5 text-[15px]">
                      {product.suitableFor.map((text) => (
                        <li key={text} className="flex gap-2.5">
                          <Icon name="check" size={20} strokeWidth={3} className="text-success" />
                          {text}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {product.description && (
                  <p className="text-[15px] leading-[26px] text-body lg:text-base">{product.description}</p>
                )}
                <Link href="/chon-cong-suat" className="text-[15px] font-bold text-link underline">
                  Chưa chắc công suất? Tính thử tại đây
                </Link>
              </div>
            </section>

            {product.body.length > 0 && (
              <section id="gioi-thieu" className="flex flex-col gap-4">
                <h2 className={heading}>Giới thiệu sản phẩm</h2>
                <ProductBody blocks={product.body} />
              </section>
            )}

            <section id="kiem-dinh" className="flex flex-col gap-4">
              <h2 className={heading}>Phiếu kiểm định</h2>
              <Inspection />
            </section>

            <section id="bao-hanh" className="flex flex-col gap-4">
              <h2 className={heading}>Bảo hành &amp; đổi trả</h2>
              <div className="grid gap-3 md:grid-cols-3">
                {[
                  [warrantyText, "Mang máy tới một trong 3 cửa hàng, hoặc gọi để được hướng dẫn."],
                  [
                    site.exchangeDays ? `Đổi máy trong ${site.exchangeDays} ngày` : "Hỗ trợ đổi máy khi lỗi kỹ thuật",
                    "Áp dụng khi lỗi do máy, không do đấu sai điện hoặc quá tải.",
                  ],
                  [shippingText, "Kỹ thuật viên đấu nối, đo điện áp ra trước khi bàn giao."],
                ].map(([title, text]) => (
                  <div key={title} className="flex flex-col gap-1.5 rounded-[18px] border border-line bg-white p-5">
                    <b className="text-[17px] leading-6">{title}</b>
                    <span className="text-[15px] leading-6 text-body">{text}</span>
                  </div>
                ))}
              </div>
            </section>

            <section id="hoi-dap" className="flex flex-col gap-4">
              <h2 className={heading}>Hỏi đáp</h2>
              <FaqList items={product.phase === 3 ? threePhaseFaq : onePhaseFaq} />
            </section>

            {related.length > 0 && (
              <section className="flex flex-col gap-4">
                <h2 className={heading}>Máy tương tự</h2>
                <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-4">
                  {related.map((item) => (
                    <ProductCard key={item.sku} item={item} layout="compact" />
                  ))}
                </div>
              </section>
            )}
          </div>
          <JsonLd data={productSchema(product)} />
          {videoSchemas(product).map((schema) => (
            <JsonLd key={schema.embedUrl} data={schema} />
          ))}
        </main>
      </ShopShell>
    </VariantProvider>
  );
}
