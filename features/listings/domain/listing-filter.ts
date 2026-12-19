import type { Listing, ListingFilters } from "../types/listing.types";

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
  constructor(private readonly value?: string) {}
  isSatisfiedBy(l: Listing) { return !this.value || l.type === this.value; }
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
      new MaxPrice(filters.maxPrice),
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
