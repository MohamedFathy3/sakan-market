import type { Listing } from "../types/listing.types";

export const WEEK_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"] as const;

type PolicySource = Pick<Listing, "minNights" | "rules" | "terms">;

// شروط الحجز والدفع الخاصة بوحدة: الحد الأدنى للليالي، العربون، التأمين، ميعاد الباقي
export class BookingPolicy {
  constructor(private readonly source: PolicySource) {}

  // الحد الأدنى بيتحدد بيوم الوصول، ولو مش متحدد يبقى العام
  minNights(checkIn: string): number {
    return this.source.rules?.minByDay?.[new Date(checkIn).getUTCDay()] ?? this.source.minNights ?? 1;
  }

  deposit(total: number): number {
    const terms = this.source.terms;
    if (!terms?.deposit) return 0;
    return Math.min(total, terms.depositType === "percent" ? Math.round((total * terms.deposit) / 100) : terms.deposit);
  }

  insurance(nightly: number): number {
    const terms = this.source.terms;
    return terms?.insuranceType === "night" ? nightly : terms?.insuranceType === "amount" ? terms.insurance : 0;
  }

  balanceText(): string {
    const days = this.source.terms?.balanceDays;
    return days ? `قبل الوصول بـ ${days} يوم` : "عند الوصول";
  }
}
