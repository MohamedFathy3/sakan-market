import { BookingStats } from "./booking-stats";
import type { Booking } from "../types/booking.types";

// تقرير الحجوزات لفترة (حسب تاريخ الوصول)
export class BookingReport {
  readonly rows: Booking[];
  readonly confirmed: BookingStats;

  constructor(bookings: Booking[], from = "", to = "", private readonly forSales = false) {
    this.rows = bookings.filter((b) => (!from || b.checkIn >= from) && (!to || b.checkIn <= to)).sort((a, b) => a.checkIn.localeCompare(b.checkIn));
    this.confirmed = new BookingStats(this.rows).confirmed;
  }

  totals(formatPrice: (n: number) => string): [string, string | number][] {
    return [
      ["عدد الحجوزات", this.rows.length], ["المؤكد", this.confirmed.count], ["الليالي المؤكدة", this.confirmed.nights],
      [this.forSales ? "قيمة المؤكد" : "الإيرادات", formatPrice(this.confirmed.revenue)],
      [this.forSales ? "عمولتك" : "عمولات المسوقين", formatPrice(this.confirmed.commission)],
    ];
  }
}
