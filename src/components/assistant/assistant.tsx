"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { OPEN_EVENT, OpenAssistant } from "./open-button";
import { Robot } from "./robot";

// Khung chat chỉ tải khi khách bấm mở, không làm chậm trang
const AssistantPanel = dynamic(() => import("./assistant-panel"), { ssr: false });

/** Nút nổi trên máy tính và khung chat. Mobile mở bằng nút ở thanh đáy. */
export function Assistant() {
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => {
      setLoaded(true);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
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
      {loaded && <AssistantPanel open={open} onClose={() => setOpen(false)} />}
    </>
  );
}
