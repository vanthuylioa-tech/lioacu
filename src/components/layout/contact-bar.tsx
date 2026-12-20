import Link from "next/link";
import { OpenAssistant } from "@/components/assistant/open-button";
import { CallLink, ZaloLink } from "@/components/ui/contact-links";
import { Icon } from "@/components/ui/icons";
import { BottomBar } from "./bottom-bar";

/** Gọi / Zalo / Hỏi trợ lý / Báo giá: thanh mảnh, tự ẩn khi kéo xuống */
export function ContactBar({ quoteHref = "/bao-gia" }: { quoteHref?: string }) {
  const item =
    "flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] leading-4 font-bold no-underline transition-colors active:bg-mist-200";
  return (
    <BottomBar autoHide>
      <div className="mx-auto grid max-w-md grid-cols-4">
        <CallLink placement="bottom_bar" className={`${item} text-action`}>
          <Icon name="phone" size={21} className="ring-phone shrink-0" />
          Gọi ngay
        </CallLink>
        <ZaloLink placement="bottom_bar" className={`${item} text-zalo`}>
          <Icon name="chat" size={21} className="shrink-0" />
          Zalo
        </ZaloLink>
        <OpenAssistant placement="bottom_bar" className={`${item} text-ink`}>
          <Icon name="robot" size={21} />
          Hỏi trợ lý
        </OpenAssistant>
        <Link href={quoteHref} className={`${item} text-ink`}>
          <Icon name="tag" size={21} className="shrink-0" />
          Báo giá
        </Link>
      </div>
    </BottomBar>
  );
}
