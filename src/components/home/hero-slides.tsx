import type { ReactNode } from "react";
import type { Banner } from "@/lib/types";

const frame = "relative h-full min-h-[380px] md:min-h-[400px] lg:min-h-[440px]";

/** Slide chữ trên nền xanh, hình vẽ bên phải (trên điện thoại hình vẽ nằm mờ phía sau chữ) */
export function Slide({ children, art, tag }: { children: ReactNode; art: ReactNode; tag?: string }) {
  return (
    <div
      className={`${frame} grid items-center gap-6 overflow-hidden bg-[radial-gradient(120%_90%_at_85%_20%,#1d4a7a_0%,#12345a_45%,#0a2540_100%)] px-5 py-7 md:px-10 md:py-10 lg:grid-cols-[1.25fr_1fr] lg:gap-12 lg:px-20`}
    >
      <div className="relative z-10 flex flex-col gap-4 lg:gap-5">
        {tag && (
          <span className="self-start rounded-full bg-volt px-3 py-1 text-xs font-extrabold tracking-wide text-navy uppercase">
            {tag}
          </span>
        )}
        {children}
      </div>
      <div className="pointer-events-none absolute -right-16 -bottom-10 w-[300px] opacity-25 lg:static lg:w-full lg:max-w-[440px] lg:justify-self-center lg:opacity-100">
        {art}
      </div>
    </div>
  );
}

/** Banner ảnh do cửa hàng tải lên trong trang quản trị; ảnh riêng cho điện thoại nếu có */
export function BannerSlide({ banner, eager }: { banner: Banner; eager: boolean }) {
  const picture = (
    <picture>
      {banner.imageMobile && <source media="(max-width: 767px)" srcSet={banner.imageMobile} />}
      <img
        src={banner.imageDesktop}
        alt={banner.title}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
    </picture>
  );
  return banner.link ? (
    <a href={banner.link} className={`${frame} block bg-navy-700`}>
      {picture}
    </a>
  ) : (
    <div className={`${frame} bg-navy-700`}>{picture}</div>
  );
}
