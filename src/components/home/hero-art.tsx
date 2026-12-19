/**
 * Hình vẽ cho banner đầu trang chủ (SVG, không dùng ảnh chụp). Màu theo bảng màu của web:
 * navy #0a2540, vàng điện #ffc400, đỏ #d92d20, trắng. Chuyển động nhẹ, tắt khi người dùng
 * bật "giảm chuyển động" (xem .hero-* trong globals.css).
 */

const NAVY = "#0a2540";
const VOLT = "#ffc400";
const RED = "#d92d20";
const GREEN = "#12b76a";

/** Vầng sáng vàng phía sau hình; mỗi hình một id để không đụng nhau trong cùng trang */
function Glow({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={id} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={VOLT} stopOpacity="0.28" />
          <stop offset="100%" stopColor={VOLT} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="220" cy="180" r="175" fill={`url(#${id})`} />
    </>
  );
}

/** Máy ổn áp: dòng điện chập chờn đi vào, sóng đều đi ra, kim đồng hồ đứng ở 220V */
export function StabilizerArt() {
  return (
    <svg viewBox="0 0 440 360" className="h-auto w-full" aria-hidden="true">
      <Glow id="hero-glow-1" />
      <defs>
        <linearGradient id="hero-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dfe6ee" />
        </linearGradient>
      </defs>

      {/* điện vào: chập chờn */}
      <polyline
        className="hero-flow"
        points="0,214 14,196 24,232 36,188 48,240 60,200 70,226 82,192 94,236 108,206"
        fill="none"
        stroke={RED}
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeDasharray="10 8"
      />
      <text x="8" y="268" fill="#9fb3c8" fontSize="15" fontWeight="700">
        150–250V
      </text>

      {/* điện ra: sóng đều */}
      <path
        className="hero-flow"
        d="M332 214 q12 -26 24 0 t24 0 t24 0 t24 0 t24 0"
        fill="none"
        stroke={VOLT}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="10 8"
      />
      <text x="370" y="268" fill={VOLT} fontSize="15" fontWeight="800">
        220V
      </text>

      {/* bóng đổ */}
      <ellipse cx="220" cy="330" rx="118" ry="12" fill="#000" opacity="0.25" />

      {/* thân máy */}
      <rect x="112" y="58" width="216" height="262" rx="22" fill="url(#hero-body)" />
      <rect x="112" y="58" width="216" height="34" rx="22" fill="#c9d6e3" />
      <rect x="112" y="76" width="216" height="16" fill="#c9d6e3" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={150 + i * 24} y="70" width="14" height="5" rx="2.5" fill="#9fb3c8" />
      ))}

      {/* đồng hồ kim */}
      <g transform="translate(220 160)">
        <circle r="56" fill="#fff" stroke={NAVY} strokeWidth="5" />
        <path d="M-40 8 A41 41 0 0 1 -26 -32" fill="none" stroke={RED} strokeWidth="7" />
        <path d="M-26 -32 A41 41 0 0 1 26 -32" fill="none" stroke={GREEN} strokeWidth="7" />
        <path d="M26 -32 A41 41 0 0 1 40 8" fill="none" stroke={RED} strokeWidth="7" />
        {[-60, -30, 0, 30, 60].map((a) => (
          <line key={a} x1="0" y1="-30" x2="0" y2="-24" stroke={NAVY} strokeWidth="2.5" transform={`rotate(${a})`} />
        ))}
        <g className="hero-needle">
          <line x1="0" y1="6" x2="0" y2="-38" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
        </g>
        <circle r="7" fill={NAVY} />
        <text y="34" textAnchor="middle" fill={NAVY} fontSize="11" fontWeight="800">
          VOLT
        </text>
      </g>

      {/* màn hình số */}
      <rect x="150" y="236" width="140" height="40" rx="8" fill={NAVY} />
      <text x="220" y="264" textAnchor="middle" fill={VOLT} fontSize="22" fontWeight="800" letterSpacing="2">
        220V
      </text>

      {/* đèn báo và công tắc */}
      <circle cx="146" cy="298" r="6" fill={GREEN} className="hero-blink" />
      <rect x="262" y="290" width="40" height="16" rx="8" fill={NAVY} />
      <circle cx="292" cy="298" r="6" fill={VOLT} />

      {/* tia sét */}
      <path d="M362 70 l-22 38 h18 l-12 32 l32 -44 h-18 l14 -26 z" fill={VOLT} />
      <path d="M80 92 l-12 20 h10 l-7 18 l18 -24 h-10 l8 -14 z" fill={VOLT} opacity="0.6" />
    </svg>
  );
}

/** Tem giá thanh lý, có số % giảm khi tính được */
export function ClearanceArt({ discount }: { discount: number }) {
  return (
    <svg viewBox="0 0 440 360" className="h-auto w-full" aria-hidden="true">
      <Glow id="hero-glow-2" />
      <g transform="rotate(-12 220 180)">
        <path d="M110 110 h170 l70 70 l-70 70 h-170 a18 18 0 0 1 -18 -18 v-104 a18 18 0 0 1 18 -18 z" fill={RED} />
        <circle cx="300" cy="180" r="13" fill="#0a2540" />
        <path d="M300 167 q60 -70 110 -40" fill="none" stroke="#c9d6e3" strokeWidth="4" strokeLinecap="round" />
        <text x="190" y="146" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="800" letterSpacing="2">
          {discount >= 5 ? "GIẢM ĐẾN" : "GIÁ"}
        </text>
        <text x="190" y="232" textAnchor="middle" fill={VOLT} fontSize="58" fontWeight="800">
          {discount >= 5 ? `-${discount}%` : "SỐC"}
        </text>
      </g>
      {[
        [70, 70, 1],
        [380, 290, 0.8],
        [90, 300, 0.6],
        [360, 60, 0.7],
      ].map(([x, y, s], i) => (
        <path
          key={i}
          className="hero-blink"
          style={{ animationDelay: `${i * 0.4}s` }}
          transform={`translate(${x} ${y}) scale(${s})`}
          d="M0 -18 C3 -4 4 -3 18 0 C4 3 3 4 0 18 C-3 4 -4 3 -18 0 C-4 -3 -3 -4 0 -18 Z"
          fill={VOLT}
        />
      ))}
    </svg>
  );
}

/** Máy cũ đổi sang máy mới, mũi tên vòng ở giữa */
export function TradeInArt() {
  const unit = (x: number, fill: string, dial: string, opacity = 1) => (
    <g transform={`translate(${x} 110)`} opacity={opacity}>
      <ellipse cx="60" cy="168" rx="62" ry="8" fill="#000" opacity="0.25" />
      <rect width="120" height="156" rx="16" fill={fill} />
      <rect width="120" height="22" rx="11" fill="#c9d6e3" />
      <circle cx="60" cy="72" r="30" fill="#fff" stroke={NAVY} strokeWidth="4" />
      <line
        x1="60"
        y1="76"
        x2={dial === "ok" ? 60 : 42}
        y2={dial === "ok" ? 50 : 58}
        stroke={NAVY}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="60" cy="76" r="5" fill={NAVY} />
      <rect x="26" y="116" width="68" height="22" rx="6" fill={NAVY} />
      <text x="60" y="132" textAnchor="middle" fill={dial === "ok" ? VOLT : "#9fb3c8"} fontSize="13" fontWeight="800">
        {dial === "ok" ? "220V" : "---"}
      </text>
    </g>
  );
  return (
    <svg viewBox="0 0 440 360" className="h-auto w-full" aria-hidden="true">
      <Glow id="hero-glow-3" />
      {unit(24, "#9fb3c8", "old", 0.9)}
      {unit(296, "#ffffff", "ok")}
      <g className="hero-spin" style={{ transformOrigin: "220px 170px" }}>
        <path d="M184 150 a40 40 0 0 1 70 -12" fill="none" stroke={VOLT} strokeWidth="7" strokeLinecap="round" />
        <path d="M262 124 l-2 22 l-20 -8 z" fill={VOLT} />
        <path d="M256 190 a40 40 0 0 1 -70 12" fill="none" stroke={VOLT} strokeWidth="7" strokeLinecap="round" />
        <path d="M178 216 l2 -22 l20 8 z" fill={VOLT} />
      </g>
      <rect x="168" y="250" width="104" height="34" rx="17" fill={VOLT} />
      <text x="220" y="273" textAnchor="middle" fill={NAVY} fontSize="15" fontWeight="800">
        ĐỔI MỚI
      </text>
    </svg>
  );
}
