import Link from "next/link";
import { Fragment } from "react";
import { breadcrumbSchema } from "@/lib/structured-data";
import { JsonLd } from "./json-ld";

export interface Crumb {
  name: string;
  href: string;
}

export function Breadcrumb({ items, className = "" }: { items: Crumb[]; className?: string }) {
  const all = [{ name: "Trang chủ", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className={`text-xs text-body md:text-[13px] lg:text-sm ${className}`}>
        {all.map((item, i) => (
          <Fragment key={item.href}>
            {i > 0 && " › "}
            {i < all.length - 1 ? (
              <Link href={item.href} className="text-link underline hover:text-link-800">
                {item.name}
              </Link>
            ) : (
              <span aria-current="page">{item.name}</span>
            )}
          </Fragment>
        ))}
      </nav>
      <JsonLd data={breadcrumbSchema(all)} />
    </>
  );
}
