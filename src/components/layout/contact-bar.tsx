import Link from "next/link";
import { CallLink, ZaloLink } from "@/components/ui/contact-links";
import { Icon } from "@/components/ui/icons";
import { BottomBar } from "./bottom-bar";

/** Gọi / Zalo / Báo giá: nút to có màu, tự ẩn khi kéo xuống. Ô bên phải dành cho robot trợ lý AI. */
export function ContactBar({ quoteHref = "/bao-gia" }: { quoteHref?: string }) {
  const button = "btn h-12 gap-1.5 px-2! text-[15px] whitespace-nowrap";
  return (
    <BottomBar autoHide dockAssistant>
      <div className="flex gap-2">
        <CallLink placement="bottom_bar" className={`${button} btn-primary flex-[1.4]`}>
          <Icon name="phone" size={19} className="ring-phone shrink-0" />
          Gọi ngay
        </CallLink>
        <ZaloLink placement="bottom_bar" className={`${button} btn-zalo flex-1`}>
          <Icon name="chat" size={19} className="shrink-0" />
          Zalo
        </ZaloLink>
        <Link href={quoteHref} className={`${button} flex-1 border-[1.5px] border-line-strong bg-white text-ink`}>
          <Icon name="tag" size={18} className="shrink-0 max-[380px]:hidden" />
          Báo giá
        </Link>
      </div>
    </BottomBar>
  );
}
