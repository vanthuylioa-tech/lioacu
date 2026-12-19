import Link from "next/link";
import { Icon } from "@/components/ui/icons";

export function Logo({ tagline = false, href = "/" }: { tagline?: boolean; href?: string | null }) {
  const content = (
    <>
      <span className="flex size-8 items-center justify-center rounded-lg bg-navy text-volt md:size-9 lg:size-10 lg:rounded-[10px]">
        <Icon name="bolt" strokeWidth={2.4} className="size-[18px] lg:size-[22px]" />
      </span>
      <span className="flex flex-col leading-[1.1]">
        <b className="text-[15px] font-extrabold whitespace-nowrap md:text-base lg:text-lg">LIOA NHẬT LINH</b>
        {tagline && (
          <span className="hidden text-[11px] font-semibold whitespace-nowrap text-body lg:block">
            Ổn áp · Biến áp chính hãng
          </span>
        )}
      </span>
    </>
  );
  const className = "flex items-center gap-2 text-navy no-underline lg:gap-2.5";
  return href ? (
    <Link href={href} className={className} aria-label="LIOA Nhật Linh – Trang chủ">
      {content}
    </Link>
  ) : (
    <span className={className}>{content}</span>
  );
}
