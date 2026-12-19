import { site, storeAddress, storeDirectionsUrl } from "@/content/site";

export function StoreCards({ className = "grid gap-3" }: { className?: string }) {
  return (
    <div className={className}>
      {site.stores.map((s) => (
        <div
          key={s.id}
          id={s.id}
          className="flex items-center justify-between gap-4 rounded-[14px] border border-line bg-white p-4"
        >
          <div className="flex flex-col gap-0.5">
            <b>{s.name}</b>
            <span className="text-sm leading-[21px] text-body">{storeAddress(s)}</span>
          </div>
          <a
            href={storeDirectionsUrl(s)}
            target="_blank"
            rel="noopener"
            className="btn h-11 shrink-0 border-[1.5px] border-navy px-3.5! text-sm"
          >
            Chỉ đường
          </a>
        </div>
      ))}
    </div>
  );
}
