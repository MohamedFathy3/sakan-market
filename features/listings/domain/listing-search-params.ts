import type { ListingFilters } from "../types/listing.types";

// الفلاتر كلها في اللينك: بتشتغل من السيرفر وينفع تتشارك
export const LIST_SEPARATORS = { type: ",", availability: ",", amenity: "|" } as const;

const isListKey = (key: string): key is keyof typeof LIST_SEPARATORS => key in LIST_SEPARATORS;

export const filterValue = (key: string, value: unknown) =>
  Array.isArray(value) ? value.join(isListKey(key) ? LIST_SEPARATORS[key] : ",") : String(value ?? "");

export function searchHref(basePath: string, filters: ListingFilters, changes: Partial<ListingFilters> = {}) {
  const params = new URLSearchParams();
  Object.entries({ ...filters, ...changes }).forEach(([key, value]) => {
    const text = filterValue(key, value);
    if (text) params.set(key, text);
  });
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}
