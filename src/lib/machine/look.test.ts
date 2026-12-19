import { describe, expect, it } from "vitest";
import catalog from "@/content/catalog.json";
import looks from "@/content/machine-looks.json";
import { machineOf, parseSize } from "./look";
import { sizeText } from "./types";

describe("parseSize", () => {
  it("dài x rộng x cao: cạnh ngắn quay ra trước", () => {
    expect(parseSize("652 x 312 x 510 mm", { shape: "half" })).toEqual({ w: 312, d: 652, h: 510 });
  });
  it("máy nằm: cạnh dài quay ra trước", () => {
    expect(parseSize("488 x 690 x 450 mm", { shape: "wide" })).toEqual({ w: 690, d: 488, h: 450 });
  });
  it("đổi cm sang mm và hiểu RxDxC", () => {
    expect(parseSize("45 × 60 × 80 cm", { shape: "half" })).toEqual({ w: 450, d: 600, h: 800 });
    expect(parseSize("560x650x830mm (RxDxC)", { shape: "tower" })).toEqual({ w: 560, d: 650, h: 830 });
  });
  it("thiếu số thì bỏ qua", () => {
    expect(parseSize(null, { shape: "half" })).toBeNull();
    expect(parseSize("510 mm", { shape: "half" })).toBeNull();
  });
});

describe("machineOf", () => {
  it("mọi sản phẩm trong catalog đều có hồ sơ ngoại hình", () => {
    expect(catalog.filter((p) => !(p.slug in looks)).map((p) => p.slug)).toEqual([]);
  });
  it("sản phẩm mới chưa có hồ sơ: vẫn dựng được nhưng không ghi số đo đoán", () => {
    const m = machineOf({ slug: "moi", shortName: "LIOA SH 10kVA", model: "", phase: 1, kva: 10, dimensions: null });
    expect(m.look.shape).toBe("half");
    expect(sizeText(m)).toBe("");
  });
});
