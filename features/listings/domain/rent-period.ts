import type { Listing } from "../types/listing.types";

export const RENT_PERIOD_LABELS = { daily: "باليوم", monthly: "بالشهر", both: "باليوم أو بالشهر" } as const;
export type RentPeriod = keyof typeof RENT_PERIOD_LABELS;

type RentSource = Partial<Pick<Listing, "purpose" | "furnished" | "usage" | "rentPeriod" | "pricing">>;

// غير المفروش والتجاري مالهمش إيجار باليوم
export const monthlyOnly = (listing: Partial<Pick<Listing, "furnished" | "usage">>) => listing.furnished === "no" || listing.usage === "commercial";
export const monthlyOnlyReason = (listing: Partial<Pick<Listing, "furnished" | "usage">>) =>
  listing.usage === "commercial" ? "الإيجار التجاري بالشهر بس" : "غير المفروش بالشهر بس";

// غير المفروش بالشهر بس. والوحدات القديمة اللي من غير اختيار بتتحدد من أسعارها
export function rentPeriodOf(listing: RentSource): RentPeriod | undefined {
  if (listing.purpose !== "rent") return undefined;
  if (monthlyOnly(listing)) return "monthly";
  return listing.rentPeriod || (listing.pricing?.monthly ? "both" : "daily");
}

// معنى خانة price: سعر البيع، أو الليلة، أو الشهر (للي بالشهر بس)
export type PriceKind = "sale" | "night" | "month";
export function priceKind(listing: RentSource): PriceKind {
  const period = rentPeriodOf(listing);
  return !period ? "sale" : period === "monthly" ? "month" : "night";
}

// «شهر»، «شهرين»، «٣ شهور»، «سنة»
export const monthsText = (n: number) => {
  const ar = (x: number) => x.toLocaleString("ar-EG");
  if (n === 1) return "شهر";
  if (n === 2) return "شهرين";
  if (n === 12) return "سنة";
  if (n === 24) return "سنتين";
  return n <= 10 ? `${ar(n)} شهور` : `${ar(n)} شهر`;
};
export const MIN_MONTH_CHOICES = [1, 2, 3, 6, 12] as const;

const UNITS: Record<PriceKind, string | undefined> = { sale: undefined, night: "/ الليلة", month: "/ الشهر" };
export const priceUnit = (listing: RentSource) => UNITS[priceKind(listing)];
