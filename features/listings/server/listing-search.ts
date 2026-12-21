import "server-only";
import { addDays, today } from "@/lib/date";
import { splitLines } from "@/lib/text";
import { ListingFilter, type AvailabilityChecker } from "../domain/listing-filter";
import { priceKind } from "../domain/rent-period";
import type { Listing, ListingFilters, ListingType } from "../types/listing.types";

export interface Stay { checkIn: string; checkOut: string }
export interface DateOption extends Stay { count: number; selected: boolean; past: boolean }
export interface ListingFacets { types: ListingType[]; amenities: string[]; price: { min: number; max: number; step: number } | null }
export interface ListingSearchResult {
  exact: Listing[];
  nearby: { listing: Listing; stay: Stay }[]; // مش متاحة في التواريخ دي، بس متاحة قريب منها
  dates: DateOption[];
  facets: ListingFacets;
}

const STRIP = [-3, -2, -1, 0, 1, 2, 3];
const NEAREST = [1, -1, 2, -2, 3, -3];
const MAX_AMENITIES = 10;

const shift = (stay: Stay, days: number): Stay => ({ checkIn: addDays(stay.checkIn, days), checkOut: addDays(stay.checkOut, days) });

// نتايج البحث: المتاح بالظبط، والمتاح قبلها أو بعدها لحد 3 أيام، وعدد المتاح في كل فترة
export function searchListings(published: Listing[], filters: ListingFilters, checker: AvailabilityChecker): ListingSearchResult {
  const { checkIn, checkOut, availability, ...rest } = filters;
  const matches = new ListingFilter(rest, checker).apply(published);
  const facets = facetsOf(new ListingFilter({ purpose: filters.purpose, city: filters.city, phase: filters.phase }, checker).apply(published));
  if (!checkIn || !checkOut) return { exact: matches, nearby: [], dates: [], facets };

  const stay = { checkIn, checkOut };
  const free = (listing: Listing, option: Stay) => checker.isAvailable(listing, option.checkIn, option.checkOut);
  const wants = (kind: "exact" | "flex") => !availability || availability.includes(kind);
  const now = today();

  const nearby = matches.filter((listing) => !free(listing, stay)).flatMap((listing) => {
    const option = NEAREST.map((days) => shift(stay, days)).find((candidate) => candidate.checkIn >= now && free(listing, candidate));
    return option ? [{ listing, stay: option }] : [];
  });

  return {
    exact: wants("exact") ? matches.filter((listing) => free(listing, stay)) : [],
    nearby: wants("flex") ? nearby : [],
    dates: STRIP.map((days) => {
      const option = shift(stay, days);
      const past = option.checkIn < now;
      return { ...option, past, selected: days === 0, count: past ? 0 : matches.filter((listing) => free(listing, option)).length };
    }),
    facets,
  };
}

// اختيارات الفلاتر من الوحدات الموجودة فعلًا
function facetsOf(listings: Listing[]): ListingFacets {
  const counts = new Map<string, number>();
  listings.forEach((l) => new Set(splitLines(l.amenities)).forEach((name) => counts.set(name, (counts.get(name) ?? 0) + 1)));
  const prices = listings.map((l) => l.price).filter((price) => price > 0);
  // سعر الليلة والشهر والبيع مينفعش يبقوا على نفس الشريط
  const comparable = new Set(listings.map(priceKind)).size === 1 && new Set(prices).size > 1;
  const step = listings[0]?.purpose === "sale" ? 50_000 : 100;
  return {
    types: [...new Set(listings.map((l) => l.type))],
    amenities: [...counts].sort((a, b) => b[1] - a[1]).slice(0, MAX_AMENITIES).map(([name]) => name),
    price: comparable ? { min: Math.floor(Math.min(...prices) / step) * step, max: Math.ceil(Math.max(...prices) / step) * step, step } : null,
  };
}
