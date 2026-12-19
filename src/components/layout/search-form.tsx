import { Icon } from "@/components/ui/icons";

/** Form GET thuần nên vẫn tìm được khi JavaScript chưa tải xong */
export function SearchForm({ defaultValue, className = "" }: { defaultValue?: string; className?: string }) {
  return (
    <form
      action="/tim-kiem"
      role="search"
      className={`flex h-11 min-w-0 flex-1 items-center overflow-hidden rounded-xl bg-mist lg:border-[1.5px] lg:border-line-strong lg:bg-white ${className}`}
    >
      <Icon name="search" size={18} className="ml-3.5 text-body lg:hidden" />
      <input
        type="search"
        name="q"
        required
        defaultValue={defaultValue}
        aria-label="Tìm sản phẩm"
        placeholder="Tìm: DRI 10kVA, 3 pha 60kVA…"
        className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-base outline-offset-[-3px] lg:px-4 lg:text-[15px]"
      />
      <button
        aria-label="Tìm kiếm"
        className="hidden h-full w-13 shrink-0 items-center justify-center bg-navy text-white lg:flex"
      >
        <Icon name="search" />
      </button>
    </form>
  );
}
