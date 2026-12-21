import { splitLines } from "@/lib/text";
import { MAX_BATHROOMS, MAX_ROOMS } from "../schemas/listing.schema";
import type { Listing, ListingFilters, ListingType } from "../types/listing.types";

// Specification pattern: كل شرط كلاس صغير، والفلتر بيركبهم. شرط جديد = كلاس جديد من غير تعديل القديم (OCP).
export interface Specification<T> {
  isSatisfiedBy(item: T): boolean;
}

// السؤال "الوحدة متاحة في الفترة دي؟" تفاصيله (الحجوزات) بتيجي من برة الـ domain (DIP)
export interface AvailabilityChecker {
  isAvailable(listing: Listing, checkIn: string, checkOut: string): boolean;
}

class Purpose implements Specification<Listing> {
  constructor(private readonly value?: string) {}
  isSatisfiedBy(l: Listing) { return !this.value || l.purpose === this.value; }
}
class City implements Specification<Listing> {
  constructor(private readonly value?: string) {}
  isSatisfiedBy(l: Listing) { return !this.value || l.city === this.value; }
}
class Phase implements Specification<Listing> {
  constructor(private readonly value?: string) {}
  isSatisfiedBy(l: Listing) { return !this.value || l.phase === this.value; }
}
class Type implements Specification<Listing> {
  constructor(private readonly values?: ListingType[]) {}
  isSatisfiedBy(l: Listing) { return !this.values || this.values.includes(l.type); }
}
class MinPrice implements Specification<Listing> {
  constructor(private readonly value?: number) {}
  isSatisfiedBy(l: Listing) { return !this.value || l.price >= this.value; }
}
// العدد بالظبط، وآخر اختيار معناه "أو أكتر"
class Count implements Specification<Listing> {
  constructor(private readonly field: "rooms" | "bathrooms", private readonly max: number, private readonly value?: number) {}
  isSatisfiedBy(l: Listing) { return !this.value || (this.value >= this.max ? l[this.field] >= this.max : l[this.field] === this.value); }
}
// لازم كل المميزات المختارة تكون موجودة
class Amenities implements Specification<Listing> {
  constructor(private readonly values?: string[]) {}
  isSatisfiedBy(l: Listing) {
    if (!this.values) return true;
    const owned = splitLines(l.amenities);
    return this.values.every((value) => owned.includes(value));
  }
}
class MaxPrice implements Specification<Listing> {
  constructor(private readonly value?: number) {}
  isSatisfiedBy(l: Listing) { return !this.value || l.price <= this.value; }
}
class Guests implements Specification<Listing> {
  constructor(private readonly value?: number) {}
  isSatisfiedBy(l: Listing) { return !this.value || (l.guests ?? 0) >= this.value; }
}
class Text implements Specification<Listing> {
  constructor(private readonly value?: string) {}
  isSatisfiedBy(l: Listing) { return !this.value || [l.title, l.description, l.governorate, l.city, l.zone, l.village, l.phase].join(" ").includes(this.value); }
}
class Available implements Specification<Listing> {
  constructor(private readonly checker: AvailabilityChecker, private readonly checkIn?: string, private readonly checkOut?: string) {}
  isSatisfiedBy(l: Listing) { return !this.checkIn || !this.checkOut || this.checker.isAvailable(l, this.checkIn, this.checkOut); }
}

export class ListingFilter implements Specification<Listing> {
  private readonly specs: Specification<Listing>[];

  constructor(filters: ListingFilters, availability: AvailabilityChecker) {
    this.specs = [
      new Purpose(filters.purpose),
      new City(filters.city),
      new Phase(filters.phase),
      new Type(filters.type),
      new MinPrice(filters.minPrice),
      new MaxPrice(filters.maxPrice),
      new Count("rooms", MAX_ROOMS, filters.rooms),
      new Count("bathrooms", MAX_BATHROOMS, filters.bathrooms),
      new Amenities(filters.amenity),
      new Guests(filters.guests),
      new Available(availability, filters.checkIn, filters.checkOut),
      new Text(filters.q),
    ];
  }

  isSatisfiedBy(listing: Listing) {
    return this.specs.every((spec) => spec.isSatisfiedBy(listing));
  }

  apply(listings: Listing[]) {
    return listings.filter((listing) => this.isSatisfiedBy(listing));
  }
}
