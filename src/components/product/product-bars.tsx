"use client";

import { useEffect, useState } from "react";
import { BottomBar } from "@/components/layout/contact-bar";
import { CallLink, ZaloLink } from "@/components/ui/contact-links";
import { Icon } from "@/components/ui/icons";
import { formatVnd } from "@/lib/format";
import { AddToCartButton } from "./add-to-cart-button";
import { useVariant } from "./variant-context";

/** Thanh dính đáy của trang sản phẩm trên mobile và tablet */
export function ProductBottomBar() {
  const { product, variant } = useVariant();
  const button = "btn h-13 rounded-[14px] px-3! text-sm md:h-[54px] md:text-base";
  return (
    <BottomBar>
      <div className="flex items-center gap-2 md:gap-3">
        <span className="mr-auto hidden flex-col md:flex">
          <span className="text-xs text-body">{product.shortName}</span>
          <b className="text-xl font-extrabold text-action tabular-nums">{formatVnd(variant.price)}</b>
        </span>
        <CallLink
          placement="product_bottom_bar"
          className={`${button} flex-col gap-0! bg-action leading-5 text-white max-md:flex-[1.6]`}
        >
          Gọi đặt hàng
          <span className="text-xs font-semibold tabular-nums md:hidden">{formatVnd(variant.price)}</span>
        </CallLink>
        <ZaloLink placement="product_bottom_bar" className={`${button} bg-zalo text-white max-md:flex-1`}>
          Zalo
        </ZaloLink>
        {variant.stock !== 0 && (
          <AddToCartButton
            sku={variant.sku}
            name={product.name}
            condition={variant.condition}
            price={variant.price}
            ariaLabel="Thêm vào giỏ"
            className={`${button} min-w-13 border-[1.5px] border-navy text-xs!`}
          >
            <Icon name="cart" size={22} />
          </AddToCartButton>
        )}
      </div>
    </BottomBar>
  );
}

/** Thanh mục lục dính đầu trang, có giá và nút gọi trên desktop */
export function SectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  const { variant } = useVariant();
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-20% 0px -70% 0px" },
    );
    sections.forEach((s) => {
      const element = document.getElementById(s.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [sections]);

  return (
    <div className="sticky top-0 z-20 border-y border-line bg-white">
      <div className="container-page flex h-14 items-center gap-4 lg:h-16">
        <nav aria-label="Mục trong trang" className="no-scrollbar flex h-full gap-5 overflow-x-auto lg:gap-8">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={active === s.id ? "true" : undefined}
              className="flex items-center border-b-[3px] border-transparent text-sm font-semibold whitespace-nowrap text-body no-underline aria-[current]:border-action aria-[current]:text-ink lg:text-[15px]"
            >
              {s.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <b className="text-xl font-extrabold text-action tabular-nums">{formatVnd(variant.price)}</b>
          <CallLink placement="product_sticky" className="btn h-11 bg-action px-4! text-sm text-white">
            Gọi đặt hàng
          </CallLink>
          <ZaloLink placement="product_sticky" className="btn h-11 bg-zalo px-4! text-sm text-white">
            Zalo
          </ZaloLink>
        </div>
      </div>
    </div>
  );
}
