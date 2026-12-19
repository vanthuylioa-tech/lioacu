import Image from "next/image";
import Link from "next/link";
import emblem from "../../../public/brand/lioa-emblem.png";

export function Logo({ tagline = false, href = "/" }: { tagline?: boolean; href?: string | null }) {
  const content = (
    <>
      {/* Biểu tượng LIOA Nhật Linh, lấy từ lioacu.com */}
      <Image src={emblem} alt="" priority className="size-9 md:size-10 lg:size-11" />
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
