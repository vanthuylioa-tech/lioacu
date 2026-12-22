import { shippingText, site, vatText, warrantyText } from "./site";

/** Nội dung khung, cần chủ cửa hàng đọc lại trước khi chạy chính thức. */
export interface Policy {
  slug: string;
  title: string;
  sections: { heading: string; body: string[] }[];
}

export const policies: Policy[] = [
  {
    slug: "bao-hanh",
    title: "Chính sách bảo hành",
    sections: [
      {
        heading: "Thời hạn",
        body: [
          site.warrantyMonths
            ? `${warrantyText}, tính từ ngày giao máy.`
            : "Thời hạn bảo hành của từng máy được báo trước khi đặt và ghi trên phiếu giao.",
          ...(site.exchangeDays ? [`Đổi máy trong ${site.exchangeDays} ngày đầu nếu lỗi kỹ thuật do máy.`] : []),
        ],
      },
      {
        heading: "Không thuộc bảo hành",
        body: ["Hỏng do đấu sai điện, quá tải, ngập nước, cháy nổ, hoặc máy đã bị tự ý tháo sửa."],
      },
      {
        heading: "Cách yêu cầu bảo hành",
        body: [`Gọi ${site.hotline.display} hoặc mang máy kèm phiếu giao tới một trong 3 cửa hàng.`],
      },
    ],
  },
  {
    slug: "giao-hang-lap-dat",
    title: "Giao hàng & lắp đặt",
    sections: [
      { heading: "Phí giao", body: [`${shippingText}.`] },
      {
        heading: "Thời gian",
        body: [
          "Nhân viên gọi xác nhận đơn và hẹn giờ giao.",
          ...(site.threePhaseLeadDays ? [`Máy 3 pha giao trong ${site.threePhaseLeadDays} ngày.`] : []),
        ],
      },
      {
        heading: "Khi nhận máy",
        body: ["Đối chiếu tem, số seri với ảnh đã gửi; xem đo điện áp ra rồi mới ký nhận và thanh toán."],
      },
    ],
  },
  {
    slug: "dieu-khoan",
    title: "Điều khoản mua hàng",
    sections: [
      {
        heading: "Người bán",
        body: [
          `Website ${new URL(site.url).host} do ${site.legalName} quản lý${site.taxCode ? `, mã số thuế ${site.taxCode}` : ""}. Liên hệ: ${site.hotline.display} hoặc ${site.hotline2.display}.`,
        ],
      },
      {
        heading: "Giá và tình trạng máy",
        body: [
          `Giá trên web tính bằng đồng Việt Nam (₫), áp dụng cho từng máy và tình trạng ghi trên trang sản phẩm: mới tồn kho, siêu lướt, đã qua sử dụng loại A hoặc loại B. ${vatText}.`,
          "Máy cũ mỗi loại chỉ có số lượng ít. Giá và tồn kho có thể thay đổi; nhân viên xác nhận lại giá, tình trạng và còn hàng khi gọi chốt đơn.",
        ],
      },
      {
        heading: "Đặt hàng",
        body: [
          "Đơn đặt trên web, qua điện thoại hoặc Zalo chỉ được giữ sau khi nhân viên gọi xác nhận.",
          "Bạn có thể xin ảnh, video chạy tải của đúng máy mình mua trước khi chốt.",
        ],
      },
      {
        heading: "Giao nhận và thanh toán",
        body: [
          `${shippingText}.`,
          "Khi nhận máy, đối chiếu tem, số seri với ảnh đã gửi; xem đo điện áp ra rồi mới ký nhận và thanh toán.",
        ],
      },
      {
        heading: "Bảo hành, đổi trả",
        body: ["Theo Chính sách bảo hành ghi trên web và trên phiếu giao của từng máy."],
      },
      {
        heading: "Nội dung trên web",
        body: [
          "Ảnh, video và bài viết trên web do cửa hàng tự chụp, quay, viết. Được trích dẫn, tóm tắt kèm đường dẫn về trang gốc; không sao chép lại để bán hàng ở nơi khác.",
        ],
      },
    ],
  },
  {
    slug: "bao-mat",
    title: "Chính sách bảo mật",
    sections: [
      {
        heading: "Thông tin thu thập",
        body: [
          "Họ tên, số điện thoại, địa chỉ và nội dung bạn điền trong form báo giá hoặc đơn hàng.",
          "Dữ liệu truy cập như trang đã xem, nút đã bấm, nguồn quảng cáo, thông qua cookie của Google.",
        ],
      },
      {
        heading: "Khung chat tư vấn",
        body: [
          "Trợ lý trả lời tự động về ổn áp LIOA. Cửa hàng không lưu nội dung chat; cuộc chat chỉ nằm trong trình duyệt của bạn và mất khi đóng tab. Nếu bạn gõ số điện thoại, số Zalo vào khung chat hoặc điền ô gọi lại, cửa hàng lưu số đó kèm vài câu bạn vừa hỏi và báo nhân viên liên hệ lại.",
          "Câu hỏi không có sẵn câu trả lời được gửi tới Gemini, dịch vụ AI của Google, sau khi che số điện thoại và email. Google có thể dùng nội dung này để cải thiện dịch vụ, nên đừng gõ thông tin riêng vào khung chat.",
        ],
      },
      {
        heading: "Mục đích",
        body: [
          "Gọi lại tư vấn, giao hàng, bảo hành và xuất hoá đơn.",
          "Đo hiệu quả quảng cáo. Số điện thoại có thể được mã hoá một chiều rồi gửi cho Google để ghép chuyển đổi.",
        ],
      },
      { heading: "Chia sẻ", body: ["Không bán thông tin của bạn. Chỉ chia sẻ phần cần thiết cho đơn vị vận chuyển và khi pháp luật yêu cầu."] },
      { heading: "Quyền của bạn", body: [`Gọi ${site.hotline.display} để xem, sửa hoặc yêu cầu xoá thông tin của mình.`] },
    ],
  },
];
