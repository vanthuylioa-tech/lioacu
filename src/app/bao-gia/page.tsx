import type { Metadata } from "next";
import { LeadForm } from "@/components/forms/lead-form";
import { SimplePage } from "@/components/layout/simple-page";

export const metadata: Metadata = {
  title: "Nhận báo giá ổn áp, biến áp",
  description: "Để lại số điện thoại và công suất cần dùng, LIOA Nhật Linh gọi lại báo giá.",
  alternates: { canonical: "/bao-gia" },
};

export default function QuotePage() {
  return (
    <SimplePage title="Nhận báo giá" href="/bao-gia" intro="Chỉ cần số điện thoại. Điền thêm công suất và địa chỉ thì báo giá sát hơn.">
      <div className="relative max-w-[720px] rounded-[20px] border border-line bg-white p-5 lg:p-7">
        <LeadForm
          kind="bao-gia"
          fields={["name", "capacity", "province", "note"]}
          notePlaceholder="Thiết bị đang dùng, điện 1 pha hay 3 pha…"
          submitLabel="Gửi yêu cầu báo giá"
          className="grid gap-3.5 sm:grid-cols-2"
        />
      </div>
    </SimplePage>
  );
}
