import Link from "next/link";
import type { ReactNode } from "react";
import { CallLink, ZaloLink } from "@/components/ui/contact-links";
import { Icon } from "@/components/ui/icons";
import { site } from "@/content/site";

export function BottomBar({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white px-3 pt-2.5 pb-[max(14px,env(safe-area-inset-bottom))] shadow-bar md:px-8 md:pt-3 lg:hidden ${className}`}
    >
      {children}
    </div>
  );
}

/** Thanh Gọi / Zalo / Báo giá dính đáy trên mobile và tablet */
export function ContactBar({ quoteHref = "/bao-gia" }: { quoteHref?: string }) {
  const button = "btn h-13 rounded-[14px] px-2! text-sm md:h-[54px] md:text-base";
  return (
    <BottomBar>
      <div className="grid grid-cols-3 gap-2 md:gap-2.5">
        <CallLink placement="bottom_bar" className={`${button} btn-primary`}>
          <Icon name="phone" size={18} className="ring-phone shrink-0" />
          <span className="md:hidden">Gọi ngay</span>
          <span className="hidden md:inline">Gọi {site.hotline.display}</span>
        </CallLink>
        <ZaloLink placement="bottom_bar" className={`${button} btn-zalo`}>
          <span className="md:hidden">Zalo</span>
          <span className="max-md:hidden">Chat Zalo</span>
        </ZaloLink>
        <Link href={quoteHref} className={`${button} btn-volt`}>
          <span className="max-md:hidden">Nhận báo giá</span>
          <span className="md:hidden">Báo giá</span>
        </Link>
      </div>
    </BottomBar>
  );
}
