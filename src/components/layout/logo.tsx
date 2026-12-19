import Link from "next/link";
import { site } from "@/content/site";

/** Bốn chữ LiOA vẽ tay, cao 100 đơn vị, rộng 358; src/app/icon.svg dùng lại đúng các nét này */
function Wordmark() {
  return (
    <g fill="#d9261c" fillRule="evenodd">
      <path d="M0 0H57V13H50Q43 13 43 21V84H54Q68 84 72 66L74 58H87L84 100H0V87H6Q13 87 13 79V21Q13 13 6 13H0Z" />
      <path d="M92 36H130V79Q130 87 137 87H142V100H92V87H96Q103 87 103 79V57Q103 49 96 49H92Z" />
      <circle cx="116.5" cy="14" r="14.5" />
      <path d="M198 -2A51 52 0 0 1 198 102A51 52 0 0 1 198 -2ZM198 12A20 38 0 0 0 198 88A20 38 0 0 0 198 12Z" />
      <path d="M290 0H316L345 78Q348 87 355 87H358V100H306V87H311Q317 87 315 81L312 73H284L281 80Q279 87 286 87H292V100H250V87H253Q260 87 263 79ZM298 32L288.5 60H307.5Z" />
    </g>
  );
}

/** Biển LiOA: khung đỏ, chữ đỏ, khẩu hiệu xanh */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 172" className={`w-auto shrink-0 ${className}`} aria-hidden="true">
      <rect x="3" y="3" width="414" height="166" rx="5" fill="#fff" stroke="#d9261c" strokeWidth="6" />
      <g transform="translate(31 17)">
        <Wordmark />
      </g>
      <text x="31" y="155" fill="#17479e" fontSize="30" fontWeight="800" textLength="358" lengthAdjust="spacingAndGlyphs">
        For now &amp; Forever!
      </text>
    </svg>
  );
}

export function Logo({ tagline = false, href = "/" }: { tagline?: boolean; href?: string | null }) {
  const content = (
    <>
      <LogoMark className="h-10 md:h-11 lg:h-13" />
      <span className="flex flex-col leading-[1.15]">
        <b className="text-[17px] font-extrabold whitespace-nowrap text-action lg:text-xl">{site.name}</b>
        {tagline && (
          <span className="hidden text-[11px] font-semibold whitespace-nowrap text-body lg:block">
            Ổn áp · Biến áp chính hãng
          </span>
        )}
      </span>
    </>
  );
  const className = "flex shrink-0 items-center gap-2.5 no-underline lg:gap-3";
  return href ? (
    <Link href={href} className={className} aria-label={`${site.name} – Trang chủ`}>
      {content}
    </Link>
  ) : (
    <span className={className}>{content}</span>
  );
}
