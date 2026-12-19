"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Icon } from "@/components/ui/icons";
import type { Product } from "@/lib/types";

/**
 * Ưu tiên theo dữ liệu có sẵn: file GLB → bộ ảnh 360° → mô hình khối minh hoạ.
 * Khi có ảnh bên trong máy thì hiện thêm tab.
 */
export function Viewer3D({ product }: { product: Product }) {
  const panel = useRef<HTMLDivElement>(null);
  const modes = [
    product.model3d && { id: "3d", label: "Mô hình 3D" },
    product.spinFrames.length > 1 && { id: "360", label: "Ảnh 360°" },
    product.interiorImages.length > 0 && { id: "inside", label: "Bên trong máy" },
  ].filter((m): m is { id: string; label: string } => !!m);
  const [mode, setMode] = useState(modes[0]?.id ?? "demo");
  const interior = product.interiorImages[0];

  return (
    <div ref={panel} className="flex min-w-0 flex-col overflow-hidden rounded-[18px] bg-coal-700 text-white">
      <div className="flex items-center gap-2 p-3">
        {modes.length > 1 ? (
          modes.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => setMode(m.id)}
              className="h-10 rounded-full px-3.5 text-sm font-semibold aria-pressed:bg-volt aria-pressed:text-coal"
            >
              {m.label}
            </button>
          ))
        ) : (
          <b className="px-2">{modes[0]?.label ?? "Mô hình minh hoạ"}</b>
        )}
        <button
          type="button"
          aria-label="Xem toàn màn hình"
          onClick={() =>
            document.fullscreenElement ? document.exitFullscreen() : panel.current?.requestFullscreen?.()
          }
          className="ml-auto flex size-11 items-center justify-center rounded-full hover:bg-white/10"
        >
          <Icon name="expand" />
        </button>
      </div>
      <div className="relative min-h-[300px] flex-1 lg:min-h-[380px]">
        {mode === "3d" && product.model3d && <ModelViewer product={product} model={product.model3d} />}
        {mode === "360" && <SpinViewer frames={product.spinFrames} name={product.name} />}
        {mode === "inside" && interior && (
          <Image src={interior.src} alt={interior.alt} fill sizes="(min-width: 1024px) 600px, 100vw" className="object-contain" />
        )}
        {mode === "demo" && <BoxModel name={product.name} />}
      </div>
    </div>
  );
}

function ModelViewer({ product, model }: { product: Product; model: NonNullable<Product["model3d"]> }) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    // Thư viện nặng nên chỉ tải khi trang thật sự có mô hình
    import("@google/model-viewer").then(
      () => setState("ready"),
      () => setState("error"),
    );
  }, []);
  if (state !== "ready") {
    return (
      <Centered>{state === "loading" ? "Đang tải mô hình 3D…" : "Không tải được mô hình 3D. Vui lòng tải lại trang."}</Centered>
    );
  }
  return (
    <model-viewer
      src={model.glb}
      ios-src={model.usdz ?? undefined}
      alt={`Mô hình 3D ${product.name}`}
      ar
      camera-controls
      touch-action="pan-y"
      shadow-intensity="1"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    />
  );
}

/** Kéo ngang bằng chuột/ngón tay hoặc dùng phím mũi tên; báo về số bước dịch chuyển */
function useDrag(onMove: (dx: number, dy: number) => void) {
  const last = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown: (e: PointerEvent) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      last.current = { x: e.clientX, y: e.clientY };
    },
    onPointerMove: (e: PointerEvent) => {
      if (!last.current) return;
      onMove(e.clientX - last.current.x, e.clientY - last.current.y);
      last.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: () => (last.current = null),
    onPointerCancel: () => (last.current = null),
    onKeyDown: (e: KeyboardEvent) => {
      const step = { ArrowLeft: -24, ArrowRight: 24 }[e.key];
      if (!step) return;
      e.preventDefault();
      onMove(step, 0);
    },
  };
}

function SpinViewer({ frames, name }: { frames: string[]; name: string }) {
  const [offset, setOffset] = useState(0);
  const drag = useDrag((dx) => setOffset((o) => o + dx));
  const index = ((Math.round(offset / 12) % frames.length) + frames.length) % frames.length;

  useEffect(() => {
    frames.forEach((src) => {
      new window.Image().src = src;
    });
  }, [frames]);

  return (
    <div
      {...drag}
      tabIndex={0}
      role="img"
      aria-label={`Ảnh xoay 360 độ ${name}. Kéo ngang hoặc dùng phím mũi tên để xoay.`}
      className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- đổi khung liên tục nên cần đúng file đã tải trước */}
      <img src={frames[index]} alt="" draggable={false} className="size-full object-contain" />
      <DragHint />
    </div>
  );
}

function BoxModel({ name }: { name: string }) {
  const [angle, setAngle] = useState({ x: -12, y: -28 });
  const drag = useDrag((dx, dy) =>
    setAngle((a) => ({ x: Math.max(-35, Math.min(10, a.x - dy * 0.3)), y: a.y + dx * 0.5 })),
  );
  const face = "absolute flex items-center justify-center backface-hidden";
  const hotspot = "flex size-6 items-center justify-center rounded-full bg-volt text-xs font-extrabold text-coal";

  return (
    <div
      {...drag}
      tabIndex={0}
      role="img"
      aria-label={`Mô hình khối minh hoạ ${name}: 1 đồng hồ kim, 2 cổng ra. Kéo hoặc dùng phím mũi tên để xoay.`}
      className="absolute inset-0 flex cursor-grab touch-pan-y items-center justify-center select-none active:cursor-grabbing"
      style={{ perspective: 900 }}
    >
      <div
        className="relative h-[210px] w-[170px] transform-3d max-md:-translate-y-4 max-md:scale-75"
        style={{ transform: `rotateX(${angle.x}deg) rotateY(${angle.y}deg)` }}
      >
        <div className={`${face} inset-0 flex-col gap-4 rounded-md bg-mist text-coal`} style={{ transform: "translateZ(100px)" }}>
          <span className="relative flex size-20 items-center justify-center rounded-full border-4 border-coal bg-white">
            <span className="h-8 w-[3px] origin-bottom -translate-y-3 rotate-30 bg-action" />
            <span className={`${hotspot} absolute -top-2 -right-3`}>1</span>
          </span>
          <span className="relative flex gap-2 rounded bg-coal px-4 py-2">
            <span className="size-3 rounded-full bg-mist" />
            <span className="size-3 rounded-full bg-mist" />
            <span className={`${hotspot} absolute -top-3 -right-4`}>2</span>
          </span>
          <b className="rounded bg-coal px-4 py-0.5 text-sm text-volt">LIOA</b>
        </div>
        <div className={`${face} inset-0 rounded-md bg-line-strong`} style={{ transform: "rotateY(180deg) translateZ(100px)" }} />
        {[90, -90].map((deg) => (
          <div
            key={deg}
            className={`${face} top-0 left-[-15px] h-full w-[200px] flex-col gap-2 rounded-md bg-line`}
            style={{ transform: `rotateY(${deg}deg) translateZ(85px)` }}
          >
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="h-1.5 w-28 rounded-full bg-coal-300/60" />
            ))}
          </div>
        ))}
        <div
          className={`${face} top-[5px] left-0 h-[200px] w-[170px] rounded-md bg-white`}
          style={{ transform: "rotateX(90deg) translateZ(105px)" }}
        />
      </div>
      <div className="pointer-events-none absolute bottom-3 left-4 flex flex-col gap-1 text-xs text-coal-100">
        <span>
          <b className="text-volt">1</b> Đồng hồ kim
        </span>
        <span>
          <b className="text-volt">2</b> Cổng điện ra
        </span>
      </div>
      <DragHint />
    </div>
  );
}

function DragHint() {
  return (
    <span className="pointer-events-none absolute right-4 bottom-3 flex items-center gap-1.5 rounded-full bg-coal/70 px-3 py-1.5 text-xs">
      <Icon name="rotate" size={14} />
      Kéo để xoay
    </span>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-coal-100">{children}</p>;
}
