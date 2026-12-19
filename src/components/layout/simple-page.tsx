import type { ReactNode } from "react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ShopShell } from "./shop-shell";

export function SimplePage({ title, intro, href, children }: { title: string; intro?: string; href: string; children: ReactNode }) {
  return (
    <ShopShell mobileHeader={{ kind: "title", title, backHref: "/" }}>
      <main className="container-page flex flex-col gap-5 py-4 pb-12 md:py-6 lg:gap-7 lg:pb-16">
        <Breadcrumb items={[{ name: title, href }]} />
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl leading-8 font-extrabold lg:text-4xl lg:leading-[44px]">{title}</h1>
          {intro && <p className="max-w-[720px] text-[15px] leading-6 text-body lg:text-base lg:leading-[26px]">{intro}</p>}
        </div>
        {children}
      </main>
    </ShopShell>
  );
}
