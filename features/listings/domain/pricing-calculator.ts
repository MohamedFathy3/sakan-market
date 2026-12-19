import { addDays, isWeekend, nightsBetween } from "@/lib/date";
import type { Listing } from "../types/listing.types";

export type Priced = Pick<Listing, "price" | "pricing">;

export interface Quote {
  nights: number;
  subtotal: number;
  total: number;
}

// بيحسب سعر الليلة والإجمالي لوحدة واحدة. نفس الكلاس بيشتغل في المتصفح للعرض وفي السيرفر للحجز.
export class PricingCalculator {
  constructor(private readonly listing: Priced) {}

  // الأولوية: المناسبة الخاصة ← سعر الشهر (ويكند/عادي) ← سعر الويكند العام ← السعر الأساسي
  nightPrice(date: string): number {
    const { price, pricing } = this.listing;
    const occasion = pricing?.occasions.find((o) => date >= o.from && date <= o.to);
    if (occasion) return occasion.price;
    const month = pricing?.months[String(new Date(date).getUTCMonth() + 1)];
    const week = month?.week ?? price;
    if (!isWeekend(date)) return week;
    return month?.weekend ?? pricing?.weekend ?? week;
  }

  quote(checkIn: string, checkOut: string): Quote {
    const nights = nightsBetween(checkIn, checkOut);
    const subtotal = Array.from({ length: nights }, (_, i) => this.nightPrice(addDays(checkIn, i))).reduce((sum, price) => sum + price, 0);
    return { nights, subtotal, total: subtotal };
  }
}
