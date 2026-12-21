import type { Listing } from "../types/listing.types";

export const RENT_PERIOD_LABELS = { daily: "باليوم", monthly: "بالشهر", both: "باليوم أو بالشهر" } as const;
export type RentPeriod = keyof typeof RENT_PERIOD_LABELS;

type RentSource = Partial<Pick<Listing, "purpose" | "furnished" | "rentPeriod" | "pricing">>;

// غير المفروش بالشهر بس. والوحدات القديمة اللي من غير اختيار بتتحدد من أسعارها
export function rentPeriodOf(listing: RentSource): RentPeriod | undefined {
  if (listing.purpose !== "rent") return undefined;
  if (listing.furnished === "no") return "monthly";
  return listing.rentPeriod || (listing.pricing?.monthly ? "both" : "daily");
}

// معنى خانة price: سعر البيع، أو الليلة، أو الشهر (للي بالشهر بس)
export type PriceKind = "sale" | "night" | "month";
export function priceKind(listing: RentSource): PriceKind {
  const period = rentPeriodOf(listing);
  return !period ? "sale" : period === "monthly" ? "month" : "night";
}

const UNITS: Record<PriceKind, string | undefined> = { sale: undefined, night: "/ الليلة", month: "/ الشهر" };
export const priceUnit = (listing: RentSource) => UNITS[priceKind(listing)];
