import Link from "next/link";
import { ShopShell } from "@/components/layout/shop-shell";

export default function NotFound() {
  return (
    <ShopShell>
      <main className="container-page flex flex-col items-center gap-4 py-20 text-center">
        <h1 className="text-3xl font-extrabold">Không tìm thấy trang</h1>
        <p className="text-body">Máy này có thể đã bán hoặc đường dẫn đã đổi.</p>
        <Link href="/on-ap-lioa-1-pha" className="btn h-12 bg-navy text-white">Xem máy đang có</Link>
      </main>
    </ShopShell>
  );
}
