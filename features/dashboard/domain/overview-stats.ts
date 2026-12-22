import { BookingStats } from "@/features/bookings/domain/booking-stats";
import type { Booking } from "@/features/bookings/types/booking.types";
import type { Listing } from "@/features/listings/types/listing.types";
import type { User } from "@/features/auth/types/auth.types";
import { isSales } from "@/features/auth/domain/roles";

export type StatCard = [label: string, value: string];

// أرقام الصفحة الرئيسية للوحة التحكم، حسب دور المستخدم
export class OverviewStats {
  readonly stats: BookingStats;

  constructor(
    private readonly user: User,
    private readonly listings: Listing[],
    bookings: Booking[],
    private readonly users: User[],
    private readonly visits: number,
    private readonly fmt: { number: (n: number) => string; price: (n: number) => string },
  ) {
    this.stats = new BookingStats(bookings);
  }

  get isSales() { return isSales(this.user.role); }
  get bookings() { return this.stats.bookings; }

  cards(): StatCard[] {
    const { number, price } = this.fmt;
    const done = this.stats.confirmed;
    if (this.isSales) {
      return [["زيارات من لينكك", number(this.visits)], ["حجوزات من لينكك", number(this.stats.count)], ["المؤكد منها", number(done.count)],
        ["عمولة مستحقة", price(done.commissionByPayment(false))], ["عمولة اتدفعت", price(done.commissionByPayment(true))]];
    }
    const cards: StatCard[] = [["الأرباح (الحجوزات المؤكدة)", price(done.revenue)], ["الوحدات", number(this.listings.length)], ["طلبات جديدة", number(this.stats.withStatus("new"))], ["العملاء", number(this.stats.customers)]];
    if (this.user.role === "admin") cards.push(["المستخدمين", number(this.users.length)]);
    if (this.user.role === "company") cards.push(["السيلز", number(this.users.length)]);
    return cards;
  }

  // أكتر 5 وحدات حجز
  topUnits() {
    return this.listings
      .map((l) => ({ label: l.title, value: this.bookings.filter((b) => b.listingId === l.id && b.status !== "cancelled").length }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }
}
