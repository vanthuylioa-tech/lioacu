import { site, storeAddress } from "./site";

/** Trang Giới thiệu (/gioi-thieu): chỉ ghi điều shop đã xác nhận, cùng nội dung với bản Markdown cho AI */
export const about = {
  title: "Giới thiệu LIOA Cũ",
  intro: `${site.name} là cửa hàng ổn áp, biến áp LIOA mới tồn kho, siêu lướt và đã qua sử dụng của ${site.legalName}, có ${site.stores.length} cửa hàng tại Hà Nội.`,
  sections: [
    {
      heading: "Chúng tôi bán gì",
      body: [
        "Ổn áp LIOA 1 pha, 3 pha khô và 3 pha ngâm dầu; biến áp hạ áp; ổ cắm, dây cáp. Ngoài LIOA còn có máy Standa.",
        "Mỗi máy ghi rõ tình trạng: mới tồn kho, siêu lướt 99%, đã qua sử dụng loại A hoặc loại B, kèm giá bằng đồng Việt Nam.",
      ],
    },
    {
      heading: "Cách chúng tôi làm",
      body: [
        "Máy cũ được đối chiếu tem, số seri; vệ sinh, thay chổi than và linh kiện mòn; rồi cắm tải chạy thử trước khi giao. Bạn có thể xin video chạy tải của đúng máy mình mua qua Zalo.",
        "Giao hàng toàn quốc, báo phí trước khi giao. Nhận sửa ổn áp và thu mua, đổi máy cũ.",
      ],
    },
    {
      heading: "Cửa hàng",
      body: site.stores.map((s) => `${s.name}: ${storeAddress(s)}.`),
    },
    {
      heading: "Liên hệ",
      body: [`Hotline ${site.hotline.display} · ${site.hotline2.display}. Zalo ${site.hotline.display}. Mở cửa tất cả các ngày trong tuần.`],
    },
  ],
};
