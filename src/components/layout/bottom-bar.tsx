"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Thanh dính đáy trên mobile và tablet. Với `autoHide`, kéo xuống đọc thì thanh trượt đi cho thoáng,
 * kéo lên hoặc tới cuối trang thì hiện lại. Với `dockAssistant`, chừa ô bên phải cho robot trợ lý
 * (nút nổi trong src/components/assistant/assistant.tsx) ngồi gắn vào thanh, robot không ẩn theo thanh.
 */
export function BottomBar({
  children,
  autoHide = false,
  dockAssistant = false,
}: {
  children: ReactNode;
  autoHide?: boolean;
  dockAssistant?: boolean;
}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!autoHide) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const atEnd = y + window.innerHeight > document.documentElement.scrollHeight - 120;
      if (y < 80 || atEnd) setHidden(false);
      else if (Math.abs(y - last) < 8) return;
      else setHidden(y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [autoHide]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-3 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))] backdrop-blur-sm transition-transform duration-300 focus-within:translate-y-0 motion-reduce:transition-none md:px-8 lg:hidden ${hidden ? "translate-y-full" : ""}`}
    >
      {dockAssistant ? <div className="pr-[74px]">{children}</div> : children}
    </div>
  );
}
