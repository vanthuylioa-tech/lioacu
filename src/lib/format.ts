export function formatVnd(value: number) {
  return `${value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}₫`;
}

/** 3.950.000 → "3,95tr" */
export function formatShortVnd(value: number) {
  return `${formatDecimal(Math.round(value / 10_000) / 100)}tr`;
}

export function formatDecimal(value: number) {
  return value.toString().replace(".", ",");
}

export function formatKva(kva: number) {
  return `${formatDecimal(kva)}kVA`;
}

export function discountPercent(price: number, compareAt: number | null) {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round((1 - price / compareAt) * 100);
}

/** % rẻ hơn máy mới, làm tròn xuống để không nói quá. Không rẻ hơn thì là 0. */
export function savingPercent(price: number, newPrice: number | undefined) {
  if (!newPrice || newPrice <= price) return 0;
  return Math.floor((1 - price / newPrice) * 100);
}

export function formatInputRange(min: number | null, max: number | null) {
  return min && max ? `${min}–${max}V` : null;
}
