import { site } from "./site";

export interface Faq {
  question: string;
  answer: string;
}

const warranty = site.warrantyMonths
  ? `Máy được bảo hành ${site.warrantyMonths} tháng tại cửa hàng.`
  : "Thời hạn bảo hành ghi rõ trên phiếu giao của từng máy và được báo trước khi bạn đặt.";
const shipping = site.innerCityShipping
  ? `Nội thành Hà Nội: ${site.innerCityShipping}. Các tỉnh khác báo phí trước khi giao.`
  : "Phí giao và lắp đặt tuỳ địa chỉ, cân nặng máy; nhân viên báo phí trước khi giao.";

export const homeFaq: Faq[] = [
  {
    question: "Ổn áp LIOA cũ có bền không?",
    answer:
      "Độ bền phụ thuộc chủ yếu vào cuộn dây và chổi than. Máy bán ra được kiểm tra cuộn dây, vệ sinh, thay chổi than nếu mòn và chạy tải thực tế. Bạn có thể xin video chạy tải của đúng máy mình mua.",
  },
  { question: "Máy cũ có được bảo hành không?", answer: warranty },
  { question: "Có giao và lắp đặt tận nơi không?", answer: shipping },
  {
    question: "Có thu mua hoặc đổi máy cũ không?",
    answer:
      "Có. Gửi ảnh máy và ảnh tem thông số qua Zalo để được báo giá. Giá thu có thể trừ thẳng vào máy mới bạn chọn.",
  },
];

export const onePhaseFaq: Faq[] = [
  {
    question: "Điện nông thôn yếu thì chọn máy nào?",
    answer:
      "Điện thường xuyên xuống dưới 150V thì chọn DRI (từ 90V); sụt sâu hơn thì chọn DRII (từ 50V). Nên đo điện áp vào giờ cao điểm trước khi mua.",
  },
  {
    question: "Xem máy trực tiếp ở đâu?",
    answer: `Tại 3 cửa hàng ở Hà Nội: ${site.stores.map((s) => s.street).join("; ")}. Gọi ${site.hotline.display} trước để chúng tôi chuẩn bị máy.`,
  },
];

export const threePhaseFaq: Faq[] = [
  {
    question: "Chọn công suất ổn áp 3 pha thế nào?",
    answer:
      "Cộng công suất các máy chạy cùng lúc rồi nhân 1,5; máy có động cơ lớn nhân 2–3. Gửi ảnh tủ điện và danh sách máy để kỹ thuật viên tính giúp.",
  },
  onePhaseFaq[1],
];
