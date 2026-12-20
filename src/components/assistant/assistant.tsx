"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { OPEN_EVENT, OpenAssistant } from "./open-button";
import { Robot } from "./robot";

// Khung chat chỉ tải khi khách bấm mở, không làm chậm trang
const AssistantPanel = dynamic(() => import("./assistant-panel"), { ssr: false });

const HINT_KEY = "lioa:assistant-hint";

/**
 * Nút nổi và khung chat. Mobile và tablet là robot tròn có nhãn, ngồi ở ô phải của thanh đáy
 * (thanh chừa chỗ bằng `dockAssistant`) và không ẩn theo thanh khi cuộn; máy tính là nút dài ở góc phải.
 */
export function Assistant() {
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const onOpen = () => {
      setLoaded(true);
      setOpen(true);
      setHint(false);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  // Lời chào cạnh robot hiện một lần mỗi phiên, vài giây rồi tự tắt
  useEffect(() => {
    if (sessionStorage.getItem(HINT_KEY)) return;
    const show = setTimeout(() => {
      sessionStorage.setItem(HINT_KEY, "1");
      setHint(true);
    }, 2500);
    const hide = setTimeout(() => setHint(false), 10000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  return (
    <>
      <OpenAssistant
        placement="floating"
        className="btn btn-primary fixed! right-6 bottom-6 z-30 h-14 rounded-full! pr-5! pl-2! text-[15px] shadow-float max-lg:hidden"
      >
        <Robot size={42} className="rounded-full ring-2 ring-white/70" />
        Hỏi trợ lý AI
      </OpenAssistant>
      <OpenAssistant
        placement="floating_mobile"
        className="fixed right-3 bottom-[calc(4px+env(safe-area-inset-bottom))] z-30 flex flex-col items-center transition-transform active:scale-95 md:right-8 lg:hidden"
      >
        <span className="assistant-pulse rounded-full shadow-float">
          <Robot size={60} className="rounded-full ring-3 ring-white" />
        </span>
        <span className="relative -mt-2.5 rounded-full border-2 border-white bg-action px-2.5 text-[13px] leading-5 font-bold whitespace-nowrap text-white shadow-float">
          Hỏi AI
        </span>
      </OpenAssistant>
      {hint && (
        <OpenAssistant
          placement="hint_mobile"
          className="pop fixed right-[84px] bottom-[calc(72px+env(safe-area-inset-bottom))] z-30 rounded-2xl rounded-br-sm bg-white px-3.5 py-2 text-left text-sm leading-5 text-ink shadow-card ring-1 ring-line md:right-[104px] lg:hidden"
        >
          <b>Cần chọn máy?</b>
          <br />
          Hỏi trợ lý AI nhé, trả lời ngay
        </OpenAssistant>
      )}
      {loaded && <AssistantPanel open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
