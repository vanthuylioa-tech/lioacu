import Link from "next/link";
import { CallLink, ZaloLink } from "@/components/ui/contact-links";
import { Icon } from "@/components/ui/icons";
import { categories } from "@/content/categories";
import { site } from "@/content/site";
import { CartButton } from "./cart-button";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { SearchForm } from "./search-form";

/**
 * Kiểu đầu trang trên điện thoại (tablet và desktop luôn như nhau):
 * - full: logo + ô tìm kiếm
 * - title: nút quay lại + tên trang
 * - none: không có, dành cho trang sản phẩm có nút nổi trên ảnh
 */
export type MobileHeader = { kind: "full" } | { kind: "title"; title: string; backHref: string } | { kind: "none" };

export function Header({ mobile }: { mobile: MobileHeader }) {
  return (
    <header className="border-b border-line bg-white max-md:has-data-[mobile=none]:border-0">
      <div className="hidden bg-navy text-xs text-navy-100 md:block lg:text-[13px]">
        <div className="container-page flex h-9 items-center justify-between lg:h-10">
          <span className="lg:hidden">3 cửa hàng Hà Nội · mở cửa tất cả các ngày</span>
          <span className="hidden lg:inline">
            3 cửa hàng tại Hà Nội: Hà Đông · Giải Phóng · KĐT Thanh Hà — mở cửa tất cả các ngày
          </span>
          <span className="lg:hidden">Giao &amp; lắp đặt tận nơi</span>
        </div>
      </div>

      <div data-mobile={mobile.kind} className="md:hidden">
        {mobile.kind === "full" && (
          <div className="flex flex-col gap-2.5 px-4 pt-2.5 pb-3">
            <div className="flex items-center gap-2.5">
              <MobileMenu className="-ml-2.5" />
              <Logo />
              <span className="ml-auto">
                <CartButton />
              </span>
            </div>
            <SearchForm className="flex-none" />
          </div>
        )}
        {mobile.kind === "title" && (
          <div className="flex h-15 items-center gap-1 px-2">
            <Link href={mobile.backHref} aria-label="Quay lại" className="flex size-11 items-center justify-center">
              <Icon name="back" size={22} />
            </Link>
            <b className="flex-1 truncate">{mobile.title}</b>
            <Link href="/tim-kiem" aria-label="Tìm kiếm" className="flex size-11 items-center justify-center">
              <Icon name="search" />
            </Link>
            <CartButton className="mr-1" />
          </div>
        )}
      </div>

      <div className="container-page hidden items-center gap-3 py-3 md:flex lg:h-18 lg:gap-4 lg:py-0 xl:gap-6">
        <MobileMenu className="rounded-xl border-[1.5px] border-line lg:hidden" />
        <Logo tagline />
        <SearchForm />
        <CallLink placement="header" className="btn hidden h-11 bg-action px-4! text-[15px] text-white lg:inline-flex">
          <Icon name="phone" size={18} />
          <span className="whitespace-nowrap">{site.hotline.display}</span>
        </CallLink>
        <ZaloLink placement="header" className="btn hidden h-11 bg-zalo px-4! text-[15px] text-white lg:inline-flex">
          Zalo
        </ZaloLink>
        <CartButton />
      </div>

      <nav
        aria-label="Danh mục chính"
        className="container-page hidden h-11 items-center gap-5 text-[13px] font-semibold whitespace-nowrap lg:flex xl:gap-7 xl:text-sm"
      >
        {categories.map((c) => (
          <Link
            key={c.slug}
            href={`/${c.slug}`}
            className={`no-underline hover:text-link ${c.clearanceOnly ? "text-action" : ""}`}
          >
            {c.navName}
          </Link>
        ))}
        <Link href="/chon-cong-suat" className="ml-auto text-body no-underline hover:text-link">
          Chọn công suất
        </Link>
        <Link href="/cua-hang" className="text-body no-underline hover:text-link">
          Cửa hàng
        </Link>
      </nav>
    </header>
  );
}
