export type ListingPurpose = "sale" | "rent";
export type ListingType = "villa" | "apartment" | "chalet" | "studio";

export interface Listing {
  id: string;
  title: string;
  description: string;
  purpose: ListingPurpose;
  type: ListingType;
  price: number;
  city: string;
  address: string;
  rooms: number;
  bathrooms: number;
  area: number;
  garages: number;
  imageUrl: string;
  agent: string;
  agentInitials: string;
  featured: boolean;
  tag: string;
}

export interface ListingFilters {
  q?: string;
  purpose?: ListingPurpose | "all";
  city?: string;
  type?: ListingType | "all";
  maxPrice?: number;
}

export const purposeLabels: Record<ListingPurpose, string> = { sale: "للبيع", rent: "للإيجار" };
export const typeLabels: Record<ListingType, string> = { villa: "فيلا", apartment: "شقة", chalet: "شاليه", studio: "استوديو" };

export function formatPrice(price: number, purpose: ListingPurpose) {
  return `${new Intl.NumberFormat("en-US").format(price)} ${purpose === "rent" ? "/ شهر" : "ج.م"}`;
}
