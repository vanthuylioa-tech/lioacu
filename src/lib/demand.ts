import type { ListingItem, Phase } from "./types";

/**
 * Máy khách hay tìm đứng trước. Thứ tự lấy từ gợi ý tìm kiếm của Google Việt Nam (58 từ khoá, 20/12/2026).
 * Thị trường đổi thì sửa các mảng dưới đây, mọi danh sách máy trên web đổi theo.
 */
const kvaOrder: Record<Phase, number[]> = {
  1: [10, 5, 7.5, 15, 3, 20, 30, 50, 25],
  3: [30, 10, 20, 15, 45, 3, 75, 100, 60, 50, 25, 5],
};
const brandOrder = ["LIOA", "Standa"];
const seriesOrder = ["DRI", "SH", "DRII", "SH3", "DR3", "NL"];
/** Máy không ghi dòng thì xếp theo điện áp vào thấp nhất */
const seriesByInput: Record<number, string> = { 90: "DRI", 150: "SH", 50: "DRII", 260: "SH3", 160: "DR3" };

/** Không có trong danh sách thì đứng cuối */
function rank<T>(order: T[], value: T) {
  const index = order.indexOf(value);
  return index === -1 ? order.length : index;
}

function demandKey(item: ListingItem) {
  const series = seriesOrder.includes(item.series) ? item.series : seriesByInput[item.inputMin ?? 0];
  return [
    Number(item.stock === 0),
    item.phase ?? 4,
    item.phase && item.kva !== null ? rank(kvaOrder[item.phase], item.kva) : Infinity,
    // Công suất ngoài danh sách: nhỏ trước
    item.kva ?? Infinity,
    rank(brandOrder, item.brand),
    rank(seriesOrder, series),
    Number(!item.image),
  ];
}

/** Máy ngang nhau giữ nguyên thứ tự cũ, tức máy mới thêm đứng trước */
export function sortByDemand(items: ListingItem[]) {
  return items
    .map((item) => ({ item, key: demandKey(item) }))
    .sort((a, b) => {
      const i = a.key.findIndex((value, n) => value !== b.key[n]);
      return i === -1 ? 0 : a.key[i] < b.key[i] ? -1 : 1;
    })
    .map(({ item }) => item);
}

/** Chỗ chỉ hiện vài máy: mỗi mức công suất một máy, hết lượt mới tới máy thứ hai */
export function spreadByKva(items: ListingItem[]) {
  const seen = new Map<string, number>();
  return items
    .map((item) => {
      const level = `${item.phase}-${item.kva}`;
      const round = seen.get(level) ?? 0;
      seen.set(level, round + 1);
      return { item, round };
    })
    .sort((a, b) => a.round - b.round)
    .map(({ item }) => item);
}

export function sortSeries(series: string[]) {
  return [...series].sort((a, b) => rank(seriesOrder, a) - rank(seriesOrder, b) || a.localeCompare(b));
}
