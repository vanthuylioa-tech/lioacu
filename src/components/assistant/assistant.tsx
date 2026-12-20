"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { OPEN_EVENT, OpenAssistant } from "./open-button";
import { Robot } from "./robot";

// Khung chat chỉ tải khi khách bấm mở, không làm chậm trang
const AssistantPanel = dynamic(() => import("./assistant-panel"), { ssr: false });

const HINT_OFF_KEY = "lioa:assistant-hint-off";
const HINT_FIRST = 3000; // lần đầu hiện sau khi vào trang
const HINT_SHOW = 9000; // mỗi lần hiện bao lâu
const HINT_EVERY = 35000; // nghỉ bao lâu rồi hiện lại

/**
 * Nút nổi và khung chat. Mobile và tablet là robot tròn có nhãn, ngồi ở ô phải của thanh đáy
 * (thanh chừa chỗ bằng `dockAssistant`) và không ẩn theo thanh khi cuộn; máy tính là nút dài ở góc phải.
 * Lời mời "Bạn cần máy gì?" hiện cạnh nút theo nhịp, cả mobile lẫn máy tính, đến khi khách bấm tắt.
 */
export function Assistant() {
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const [off, setOff] = useState(false);
  // Mỗi lần lời mời hiện, vòng sáng quanh robot chạy lại
  const [round, setRound] = useState(0);
  const shown = useRef(false);

  useEffect(() => {
    const onOpen = () => {
      setLoaded(true);
      setOpen(true);
      setHint(false);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  // Lời mời hiện vài giây rồi tắt, lặp lại đều; ngưng khi khung chat đang mở, tab bị ẩn hoặc khách đã bấm ×
  useEffect(() => {
    if (open || off || sessionStorage.getItem(HINT_OFF_KEY)) return;
    let timer: ReturnType<typeof setTimeout>;
    const wait = (delay: number) => {
      timer = setTimeout(() => {
        if (document.hidden) return wait(HINT_FIRST);
        shown.current = true;
        setHint(true);
        setRound((r) => r + 1);
        timer = setTimeout(() => {
          setHint(false);
          wait(HINT_EVERY);
        }, HINT_SHOW);
      }, delay);
    };
    wait(shown.current ? HINT_EVERY : HINT_FIRST);
    return () => clearTimeout(timer);
  }, [open, off]);

  const dismiss = () => {
    sessionStorage.setItem(HINT_OFF_KEY, "1");
    setOff(true);
    setHint(false);
  };

  return (
    <>
      <OpenAssistant
        placement="floating"
        className="btn btn-primary fixed! right-6 bottom-6 z-30 h-14 rounded-full! pr-5! pl-2! text-[15px] shadow-float max-lg:hidden"
      >
        <span key={round} className="assistant-pulse rounded-full">
          <Robot size={42} className="rounded-full ring-2 ring-white/70" />
        </span>
        Hỏi trợ lý AI
      </OpenAssistant>
      <OpenAssistant
        placement="floating_mobile"
        className="fixed right-3 bottom-[calc(4px+env(safe-area-inset-bottom))] z-30 flex flex-col items-center transition-transform active:scale-95 md:right-8 lg:hidden"
      >
        <span key={round} className="assistant-pulse rounded-full shadow-float">
          <Robot size={60} className="rounded-full ring-3 ring-white" />
        </span>
        <span className="relative -mt-2.5 rounded-full border-2 border-white bg-action px-2.5 text-[13px] leading-5 font-bold whitespace-nowrap text-white shadow-float">
          Hỏi AI
        </span>
      </OpenAssistant>
      {hint && !open && (
        <div className="pop fixed right-[84px] bottom-[calc(72px+env(safe-area-inset-bottom))] z-30 md:right-[104px] lg:right-6 lg:bottom-[92px]">
          <OpenAssistant
            placement="hint"
            className="rounded-2xl rounded-br-sm bg-white py-2 whitespace-nowrap pr-4 pl-3.5 text-left text-sm leading-5 text-ink shadow-card ring-1 ring-line lg:text-[15px]"
          >
            <b>Bạn cần máy gì?</b>
            <br />
            Hỏi trợ lý AI nhé
          </OpenAssistant>
          <button
            type="button"
            aria-label="Tắt lời mời"
            onClick={dismiss}
            className="absolute -top-3 -left-3 grid size-7 place-items-center rounded-full bg-white text-base leading-none text-muted shadow-card ring-1 ring-line"
          >
            ×
          </button>
        </div>
      )}
      {loaded && <AssistantPanel open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
