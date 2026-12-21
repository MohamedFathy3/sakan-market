import { TYPE_PLURALS, type ListingFilters } from "../types/listing.types";
import { searchHref } from "./listing-search-params";

const PURPOSES = { rent: "للإيجار", sale: "للبيع" } as const;

// عنوان الصفحة ومسارها حسب البحث: شاليهات للإيجار في مارينا 5
export function listingHeading({ purpose, type, city, phase }: ListingFilters) {
  const place = phase ?? city;
  const noun = type?.length === 1 ? TYPE_PLURALS[type[0]] : purpose || place ? "وحدات" : "كل الوحدات";
  const steps: { label: string; filters: ListingFilters }[] = [
    { label: purpose ? `وحدات ${PURPOSES[purpose]}` : "الوحدات", filters: { purpose } },
    ...(city ? [{ label: city, filters: { purpose, city } }] : []),
    ...(phase ? [{ label: phase, filters: { purpose, city, phase } }] : []),
  ];
  return {
    title: [noun, purpose && PURPOSES[purpose], place && `في ${place}`].filter(Boolean).join(" "),
    crumbs: steps.map((step, index) => ({ label: step.label, href: index < steps.length - 1 ? searchHref("/listings", step.filters) : undefined })),
  };
}
