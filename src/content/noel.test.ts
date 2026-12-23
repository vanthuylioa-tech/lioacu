import { describe, expect, it } from "vitest";
import type { ListingItem } from "@/lib/types";
import { savingPercent } from "@/lib/format";
import { noel, pickNoelItems } from "./noel";

const item = (sku: string, stock: number | null = null) => ({ sku, stock }) as ListingItem;
const before = Date.parse(noel.endsAt) - 1000;
const all = noel.skus.map((sku) => item(sku));

describe("pickNoelItems", () => {
  it("giữ thứ tự khai báo, bỏ máy ngoài danh sách", () => {
    const listing = [item("KHAC"), ...all.toReversed()];
    expect(pickNoelItems(listing, before).map((i) => i.sku)).toEqual(noel.skus);
  });

  it("bỏ máy hết hàng hoặc đã ẩn", () => {
    const listing = [item(noel.skus[0], 0), item(noel.skus[1], 2)];
    expect(pickNoelItems(listing, before).map((i) => i.sku)).toEqual([noel.skus[1]]);
  });

  it("giá máy mới chỉ khai cho máy có trong khu", () => {
    expect(noel.skus).toEqual(expect.arrayContaining(Object.keys(noel.newPrices)));
  });

  it("phần trăm rẻ hơn máy mới làm tròn xuống, không rẻ hơn thì là 0", () => {
    expect(savingPercent(1_800_000, 3_500_000)).toBe(48);
    expect(savingPercent(3_500_000, 3_500_000)).toBe(0);
    expect(savingPercent(1_800_000, undefined)).toBe(0);
  });

  it("hết hạn thì ẩn cả khu", () => {
    expect(pickNoelItems(all, Date.parse(noel.endsAt) + 1)).toEqual([]);
  });
});
