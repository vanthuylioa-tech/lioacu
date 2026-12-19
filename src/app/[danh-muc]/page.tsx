import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView } from "@/components/catalog/catalog-view";
import { ShopShell } from "@/components/layout/shop-shell";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { CallLink, ZaloLink } from "@/components/ui/contact-links";
import { categories, getCategory } from "@/content/categories";
import { getCategoryListing } from "@/server/catalog";

export const revalidate = 600;
export const dynamicParams = false;

interface Props {
  params: Promise<{ "danh-muc": string }>;
}

export function generateStaticParams() {
  return categories.map((c) => ({ "danh-muc": c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = getCategory((await params)["danh-muc"]);
  if (!category) return {};
  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: `/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const category = getCategory((await params)["danh-muc"]);
  if (!category) notFound();
  const items = await getCategoryListing(category.slug);

  return (
    <ShopShell mobileHeader={{ kind: "title", title: category.navName, backHref: "/" }}>
      <main className="container-page flex flex-col gap-4 py-4 md:py-6 lg:gap-6 lg:pb-16">
        <Breadcrumb items={[{ name: category.name, href: `/${category.slug}` }]} />
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl leading-8 font-extrabold md:text-[30px] md:leading-[38px] lg:text-4xl lg:leading-[44px]">
            {category.name}
          </h1>
          <p className="max-w-[720px] text-sm leading-[22px] text-body md:text-base md:leading-[26px]">
            {category.description}
          </p>
        </div>

        {items.length > 0 ? (
          <CatalogView items={items} />
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-[18px] border border-line bg-white p-6 lg:p-8">
            <b className="text-xl">Danh mục đang cập nhật trên web</b>
            <p className="max-w-[560px] text-[15px] leading-6 text-body">
              Kho có thể vẫn có máy bạn cần. Nhắn Zalo hoặc gọi để hỏi hàng và nhận báo giá.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <CallLink placement="category_empty" className="btn h-12 bg-action text-white">
                Gọi hỏi hàng
              </CallLink>
              <ZaloLink placement="category_empty" className="btn h-12 bg-zalo text-white">
                Nhắn Zalo
              </ZaloLink>
            </div>
          </div>
        )}

        {category.guide && (
          <section className="flex flex-col gap-3 rounded-[18px] border border-line bg-white p-5 lg:p-8">
            <h2 className="text-xl font-bold lg:text-2xl">{category.guide.title}</h2>
            {category.guide.body.map((text) => (
              <p key={text} className="max-w-[860px] text-[15px] leading-[26px] text-body">
                {text}
              </p>
            ))}
          </section>
        )}
      </main>
    </ShopShell>
  );
}
