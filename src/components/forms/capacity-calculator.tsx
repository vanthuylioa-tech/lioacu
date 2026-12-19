"use client";

import Link from "next/link";
import { useState } from "react";
import { QtyStepper } from "@/components/product/buy-box";
import { appliances, recommendCapacity } from "@/lib/capacity";
import { formatDecimal, formatKva } from "@/lib/format";

export function CapacityCalculator({ availableKva }: { availableKva: number[] }) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const { totalWatts, neededKva, size } = recommendCapacity(quantities);
  const inStock = size !== null && availableKva.includes(size);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[1fr_380px] lg:gap-8">
      <ul className="grid gap-x-8 rounded-[18px] border border-line bg-white p-4 md:grid-cols-2 lg:p-6">
        {appliances.map((a) => (
          <li key={a.id} className="flex min-h-16 items-center justify-between gap-3 border-b border-line py-2">
            <span className="flex flex-col">
              <b className="text-[15px]">{a.label}</b>
              <span className="text-[13px] text-body">khoảng {a.watts}W</span>
            </span>
            <QtyStepper
              allowZero
              label={a.label}
              value={quantities[a.id] ?? 0}
              max={20}
              onChange={(qty) => setQuantities({ ...quantities, [a.id]: qty })}
            />
          </li>
        ))}
      </ul>
      <section role="status" className="flex flex-col gap-3 rounded-[20px] bg-navy p-5 text-white lg:sticky lg:top-6 lg:p-7">
        {totalWatts === 0 ? (
          <p className="text-[15px] leading-6 text-navy-100">Chọn những thiết bị thường chạy cùng lúc để xem công suất nên mua.</p>
        ) : (
          <>
            <span className="text-sm text-navy-100">Nên chọn ổn áp</span>
            <b className="text-[40px] leading-[48px] font-extrabold text-volt">{size ? formatKva(size) : "Trên 50kVA"}</b>
            <span className="text-sm leading-[22px] text-navy-100">
              Tổng tải {formatDecimal(totalWatts / 1000)}kW, tính hệ số khởi động cần khoảng{" "}
              {formatDecimal(Math.round(neededKva * 10) / 10)}kVA.
            </span>
            {size && inStock ? (
              <Link href={`/on-ap-lioa-1-pha?kva=${size}`} className="btn h-[52px] bg-volt text-navy">Xem máy {formatKva(size)}</Link>
            ) : (
              <Link href="/bao-gia" className="btn h-[52px] bg-volt text-navy">{size ? `Hỏi hàng ${formatKva(size)}` : "Nhờ khảo sát tải"}</Link>
            )}
          </>
        )}
      </section>
    </div>
  );
}
