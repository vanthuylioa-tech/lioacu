"use client";

import Link from "next/link";
import { useState } from "react";
import { formatKva } from "@/lib/format";
import type { ListingItem } from "@/lib/types";

type FinderItem = Pick<ListingItem, "phase" | "kva">;
type Phase = 1 | 3;

const choices: Record<Phase, { label: string; kva: number | null }[]> = {
  1: [...[3, 5, 7.5, 10, 15, 20].map((kva) => ({ label: formatKva(kva), kva })), { label: "Chưa biết", kva: null }],
  3: [...[30, 60, 75, 100].map((kva) => ({ label: formatKva(kva), kva })), { label: "Chưa biết", kva: null }],
};

/** Ô "Tìm đúng máy" dưới hàng danh mục: chọn số pha và công suất, nút hiện luôn số máy còn hàng */
export function Finder({ items }: { items: FinderItem[] }) {
  const [phase, setPhase] = useState<Phase>(1);
  const [kva, setKva] = useState<number | null>(10);

  const count = items.filter((i) => i.phase === phase && i.kva === kva).length;
  const base = phase === 1 ? "/on-ap-lioa-1-pha" : "/on-ap-3-pha-kho";
  const cta =
    kva === null
      ? { href: "/chon-cong-suat", label: "Tính công suất giúp tôi →" }
      : count > 0
        ? {
            href: `${base}?kva=${kva}`,
            label: `Xem ${count} máy ${formatKva(kva)} còn hàng →`,
          }
        : { href: "/bao-gia", label: `Hỏi hàng ${formatKva(kva)} →` };

  return (
    <section className="grid gap-4 rounded-[20px] border border-line bg-white p-4 text-ink shadow-card md:p-6 lg:grid-cols-[minmax(0,340px)_1fr_auto] lg:items-end lg:gap-8">
      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-bold md:text-xl">Tìm đúng máy trong 10 giây</h2>
        <div role="group" aria-label="Nguồn điện" className="grid grid-cols-2 gap-2">
          {([1, 3] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={phase === p}
              onClick={() => {
                setPhase(p);
                setKva(p === 1 ? 10 : 30);
              }}
              className="flex min-h-13 flex-col items-center justify-center rounded-xl border-[1.5px] border-line-strong font-bold aria-pressed:border-navy aria-pressed:bg-navy aria-pressed:text-white"
            >
              {p} pha
              <span className="text-xs font-medium opacity-80">{p === 1 ? "Nhà ở, cửa hàng" : "Xưởng, toà nhà"}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-body">Công suất cần dùng</span>
        <div role="group" aria-label="Công suất" className="flex flex-wrap gap-2">
          {choices[phase].map((c) => (
            <button
              key={c.label}
              type="button"
              className="chip h-11!"
              aria-pressed={kva === c.kva}
              onClick={() => setKva(c.kva)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <Link href={cta.href} className="btn h-[52px] bg-volt text-navy lg:min-w-[260px]">
        {cta.label}
      </Link>
    </section>
  );
}
