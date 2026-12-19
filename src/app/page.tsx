import type { Metadata } from "next";
import Link from "next/link";
import { LeadForm } from "@/components/forms/lead-form";
import { Finder } from "@/components/home/finder";
import { BannerSlide, Slide } from "@/components/home/hero-slides";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { FlashSale } from "@/components/home/flash-sale";
import { ShopShell } from "@/components/layout/shop-shell";
import { CallLink, ZaloLink } from "@/components/ui/contact-links";
import { FaqList } from "@/components/ui/faq-list";
import { Icon, type IconName } from "@/components/ui/icons";
import { JsonLd } from "@/components/ui/json-ld";
import { StoreCards } from "@/components/ui/store-cards";
import { homeFaq } from "@/content/faq";
import { site } from "@/content/site";
import { localBusinessSchema } from "@/lib/structured-data";
import type { ListingItem } from "@/lib/types";
import { getListing } from "@/server/catalog";
import { db } from "@/server/repositories";

export const revalidate = 600;
export const metadata: Metadata = { alternates: { canonical: "/" } };

const shortcuts: {
  label: string;
  href: string;
  icon: IconName;
  tile: string;
}[] = [
  {
    label: "Ổn áp 1 pha",
    href: "/on-ap-lioa-1-pha",
    icon: "onePhase",
    tile: "bg-volt-50",
  },
  {
    label: "Ổn áp 3 pha khô",
    href: "/on-ap-3-pha-kho",
    icon: "threePhase",
    tile: "bg-link-50",
  },
  {
    label: "3 pha ngâm dầu",
    href: "/on-ap-3-pha-ngam-dau",
    icon: "oil",
    tile: "bg-success-50",
  },
  {
    label: "Biến áp hạ áp",
    href: "/bien-ap-ha-ap-3-pha",
    icon: "transformer",
    tile: "bg-[#f1ecff]",
  },
  {
    label: "Ổ cắm LIOA",
    href: "/o-cam-day-cap",
    icon: "socket",
    tile: "bg-[#ffedeb]",
  },
  {
    label: "Dây cáp điện",
    href: "/o-cam-day-cap",
    icon: "cable",
    tile: "bg-mist-200",
  },
  {
    label: "Giá thanh lý",
    href: "/gia-thanh-ly",
    icon: "tag",
    tile: "bg-action text-white",
  },
  {
    label: "Chọn công suất",
    href: "/chon-cong-suat",
    icon: "pulse",
    tile: "bg-navy text-volt",
  },
];

const needs = [
  {
    title: "Hộ gia đình",
    range: "3 – 10kVA",
    text: "Điều hoà, tủ lạnh, bình nóng lạnh, TV.",
    href: "/on-ap-lioa-1-pha",
  },
  {
    title: "Cửa hàng · Văn phòng",
    range: "10 – 30kVA",
    text: "Tủ đông, máy tính, điều hoà nhiều phòng.",
    href: "/on-ap-lioa-1-pha",
  },
  {
    title: "Nhà xưởng 3 pha",
    range: "30 – 2000kVA",
    text: "Máy CNC, máy nén khí, dây chuyền sản xuất.",
    href: "/on-ap-3-pha-kho",
  },
];

const steps = [
  { title: "Kiểm tra nguồn gốc", text: "Đối chiếu tem, số seri và đời máy." },
  {
    title: "Vệ sinh & thay thế",
    text: "Làm sạch, thay chổi than và linh kiện mòn.",
  },
  { title: "Chạy tải thực tế", text: "Cắm tải, quay video gửi bạn qua Zalo." },
  {
    title: "Giao & bảo hành",
    text: "Giao, lắp đặt tận nơi và bảo hành tại cửa hàng.",
  },
];

export default async function HomePage() {
  const [listing, banners] = await Promise.all([getListing(), db.banners.listLive().catch(() => [])]);
  const available = listing.filter((i) => i.stock !== 0);
  const withImage = available.filter((i) => i.image);
  const clearance = available.filter((i) => i.clearance);
  const discountOf = (i: ListingItem) => (i.compareAtPrice ? Math.round((1 - i.price / i.compareAtPrice) * 100) : 0);
  const maxDiscount = Math.max(0, ...clearance.map(discountOf));
  const clearanceItem = clearance.filter((i) => i.image).sort((a, b) => discountOf(b) - discountOf(a))[0];
  const heroItem = withImage.find((i) => i.phase === 1) ?? withImage[0];
  const tradeInItem = withImage.find((i) => i.phase === 3 && i !== clearanceItem) ?? withImage[1];
  const reviews = site.googleReviews;
  const stats = [
    { value: "34 năm", label: "Thương hiệu LIOA" },
    { value: "50+ nước", label: "LIOA xuất khẩu" },
    { value: `${site.stores.length} cửa hàng`, label: "Tại Hà Nội" },
    {
      value: site.deliveredCount && `${site.deliveredCount} máy`,
      label: "Đã giao",
    },
  ].filter((s) => s.value);

  return (
    <ShopShell>
      <main>
        <section className="bg-navy pt-4 pb-24 text-white md:pt-6 lg:pb-28">
          <div className="container-page">
            <HeroCarousel>
              <Slide image={heroItem?.image ?? null} priority>
                <h1 className="text-[28px] leading-[36px] font-extrabold md:text-[40px] md:leading-[48px] lg:text-5xl lg:leading-[56px]">
                  Ổn áp LIOA chính hãng, giá thanh lý — <span className="text-volt">test tải trước khi giao</span>
                </h1>
                <p className="max-w-[540px] text-[15px] leading-6 text-navy-100 md:text-lg md:leading-7">
                  Máy mới tồn kho, siêu lướt và đã qua sử dụng. Xem máy tại {site.stores.length} cửa hàng Hà Nội hoặc
                  nhận video chạy tải qua Zalo.
                </p>
                <div className="hidden gap-3 md:flex">
                  <CallLink placement="hero" className="btn h-13 bg-action text-white">
                    <Icon name="phone" size={18} />
                    Gọi {site.hotline.display}
                  </CallLink>
                  <ZaloLink placement="hero" className="btn h-13 bg-zalo text-white">
                    Chat Zalo
                  </ZaloLink>
                </div>
              </Slide>
              {banners.map((b, i) => (
                <BannerSlide key={b.id} banner={b} eager={i === 0} />
              ))}
              {clearance.length > 0 && (
                <Slide image={clearanceItem?.image ?? null} tag="Giá thanh lý">
                  <p className="text-[28px] leading-[36px] font-extrabold md:text-[40px] md:leading-[48px] lg:text-5xl lg:leading-[56px]">
                    {maxDiscount >= 5 ? (
                      <>
                        Xả kho giảm đến <span className="text-volt">{maxDiscount}%</span>
                      </>
                    ) : (
                      <>
                        Ổn áp tồn kho, siêu lướt <span className="text-volt">giá thanh lý</span>
                      </>
                    )}
                  </p>
                  <p className="max-w-[540px] text-[15px] leading-6 text-navy-100 md:text-lg md:leading-7">
                    {clearance.length} máy đang xả kho, mỗi máy chỉ có số lượng ít. Máy nào cũng được chạy tải trước khi
                    giao.
                  </p>
                  <Link href="/gia-thanh-ly" className="btn h-13 self-start bg-volt text-navy">
                    Xem máy thanh lý →
                  </Link>
                </Slide>
              )}
              <Slide image={tradeInItem?.image ?? null} tag="Thu mua máy cũ">
                <p className="text-[28px] leading-[36px] font-extrabold md:text-[40px] md:leading-[48px] lg:text-5xl lg:leading-[56px]">
                  Đổi máy cũ, <span className="text-volt">trừ thẳng vào máy mới</span>
                </p>
                <p className="max-w-[540px] text-[15px] leading-6 text-navy-100 md:text-lg md:leading-7">
                  Thu mua ổn áp LIOA, Standa cũ tại Hà Nội. Gửi ảnh máy qua Zalo để nhận báo giá.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/thu-mua-may-cu" className="btn h-13 bg-volt text-navy">
                    Xem cách thu mua →
                  </Link>
                  <ZaloLink placement="hero-trade-in" className="btn h-13 bg-zalo text-white">
                    Gửi ảnh qua Zalo
                  </ZaloLink>
                </div>
              </Slide>
            </HeroCarousel>
          </div>
        </section>

        <div className="container-page relative -mt-16 flex flex-col gap-10 pb-12 lg:-mt-18 lg:gap-16 lg:pb-16">
          <nav
            aria-label="Danh mục nổi bật"
            className="grid grid-cols-4 gap-x-2 gap-y-4 rounded-[20px] border border-line bg-white px-3 py-4 shadow-card md:p-5 lg:grid-cols-8 lg:px-6 lg:py-6"
          >
            {shortcuts.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className="flex flex-col items-center gap-2 text-center text-xs leading-4 font-semibold no-underline md:text-sm md:leading-[18px]"
              >
                <span className={`flex size-13 items-center justify-center rounded-2xl lg:size-16 ${s.tile}`}>
                  <Icon name={s.icon} size={26} strokeWidth={1.8} />
                </span>
                {s.label}
              </Link>
            ))}
          </nav>

          <Finder items={available.map(({ phase, kva }) => ({ phase, kva }))} />

          <dl className="-mt-4 grid grid-cols-3 gap-2 text-center lg:-mt-8 lg:flex lg:justify-around">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse">
                <dt className="text-xs text-body md:text-sm">{s.label}</dt>
                <dd className="text-lg font-extrabold md:text-2xl lg:text-[28px]">{s.value}</dd>
              </div>
            ))}
          </dl>

          <FlashSale items={available.filter((i) => i.clearance)} endsAt={site.flashSaleEndsAt} />

          <section className="flex flex-col gap-5">
            <h2 className="text-[22px] leading-[30px] font-bold lg:text-[28px] lg:leading-9">
              Chọn công suất theo nhu cầu
            </h2>
            <div className="grid gap-3 md:grid-cols-3 md:gap-4">
              {needs.map((n) => (
                <Link
                  key={n.title}
                  href={n.href}
                  className="flex flex-col gap-1.5 rounded-[18px] border border-line bg-white p-5 no-underline transition-shadow hover:shadow-card lg:p-6"
                >
                  <span className="text-sm font-semibold text-body">{n.title}</span>
                  <b className="text-[22px] font-extrabold lg:text-2xl">{n.range}</b>
                  <span className="text-[15px] leading-6 text-body">{n.text}</span>
                  <span className="mt-1 text-sm font-bold text-link">Xem máy →</span>
                </Link>
              ))}
            </div>
            <p className="rounded-[14px] bg-volt-50 px-4 py-3.5 text-[15px] leading-6 text-volt-800">
              <b>Mẹo tính nhanh:</b> tổng công suất thiết bị dùng cùng lúc × 1,5. Thiết bị có động cơ (điều hoà, máy
              bơm, máy nén) × 2–3.{" "}
              <Link href="/chon-cong-suat" className="font-bold underline">
                Tính ngay
              </Link>
            </p>
          </section>

          <section className="flex flex-col gap-6 rounded-[20px] bg-navy p-5 text-white md:p-8 lg:p-10">
            <h2 className="text-[22px] leading-[30px] font-bold lg:text-[28px] lg:leading-9">
              Máy cũ nhưng không “mua mò”
            </h2>
            <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-3.5 lg:flex-col">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-volt font-extrabold text-navy">
                    {i + 1}
                  </span>
                  <span className="flex flex-col gap-1">
                    <b className="text-lg">{s.title}</b>
                    <span className="text-[15px] leading-6 text-navy-100">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {reviews && (
            <section className="grid gap-6 rounded-[20px] border border-line bg-white p-5 lg:grid-cols-[260px_1fr] lg:p-8">
              <div className="flex flex-col gap-2">
                <h2 className="text-xl font-bold">Đánh giá trên Google</h2>
                <b className="text-5xl font-extrabold">{reviews.rating.toString().replace(".", ",")}</b>
                <span className="text-sm text-body">{reviews.count} đánh giá</span>
                {(["5★", "4★", "3★", "1–2★"] as const).map((label, i) => (
                  <span key={label} className="flex items-center gap-2 text-xs">
                    <span className="w-8">{label}</span>
                    <span className="h-1.5 flex-1 rounded-full bg-mist-200">
                      <span
                        className="block h-full rounded-full bg-star"
                        style={{ width: `${reviews.breakdown[i]}%` }}
                      />
                    </span>
                  </span>
                ))}
                <a href={reviews.url} target="_blank" rel="noopener" className="text-sm font-bold text-link underline">
                  Xem trên Google Maps
                </a>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {reviews.quotes.map((q) => (
                  <blockquote key={q.author} className="flex flex-col gap-2 rounded-[14px] bg-mist p-4">
                    <p className="text-[15px] leading-6">“{q.text}”</p>
                    <footer className="text-[13px] text-body">
                      <b className="text-ink">{q.author}</b> · {q.context}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </section>
          )}

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-8">
            <section className="flex flex-col gap-4">
              <h2 className="text-[22px] font-bold lg:text-[28px]">Câu hỏi thường gặp</h2>
              <FaqList items={homeFaq} />
            </section>
            <section className="flex flex-col gap-4">
              <h2 className="text-[22px] font-bold lg:text-[28px]">Xem máy tại cửa hàng</h2>
              <StoreCards />
            </section>
          </div>

          <section className="grid items-center gap-5 rounded-[20px] bg-action-700 p-5 text-white md:p-8 lg:grid-cols-[1fr_1.2fr] lg:gap-10 lg:p-10">
            <div className="flex flex-col gap-2">
              <h2 className="text-2xl leading-8 font-extrabold lg:text-[32px] lg:leading-10">
                Không chắc cần bao nhiêu kVA?
              </h2>
              <p className="text-[15px] leading-6">Để lại số điện thoại, kỹ thuật viên gọi lại tính giúp, miễn phí.</p>
            </div>
            <LeadForm
              kind="goi-lai"
              submitLabel="Gọi lại cho tôi"
              submitClassName="bg-volt text-navy"
              className="grid gap-3 sm:grid-cols-[1fr_auto]"
            />
          </section>
        </div>
        <JsonLd data={localBusinessSchema()} />
      </main>
    </ShopShell>
  );
}
