const arabicNumberFormatter = new Intl.NumberFormat("ar-EG");

export const formatNumber = (n: number) => arabicNumberFormatter.format(n);

export function formatListingCount(count: number) {
  const value = Math.max(0, Math.trunc(count));
  if (value === 0) return "لا توجد إعلانات";
  if (value === 1) return "إعلان واحد";
  if (value === 2) return "إعلانان";
  const remainder = value % 100;
  const noun = (value >= 3 && value <= 10) || (remainder >= 3 && remainder <= 10) ? "إعلانات" : "إعلانًا";
  return `${formatNumber(value)} ${noun}`;
}

export const nightsLabel = (n: number) => (n === 1 ? "ليلة واحدة" : n === 2 ? "ليلتين" : `${formatNumber(n)} ${n <= 10 ? "ليالي" : "ليلة"}`);
