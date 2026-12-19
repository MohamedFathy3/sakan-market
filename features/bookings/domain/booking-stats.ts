import type { ChartDatum } from "@/components/ui/chart";
import type { Booking } from "../types/booking.types";

// حسابات على مجموعة حجوزات: المؤكد، الإيراد، العمولات، والتوزيع الشهري
export class BookingStats {
  constructor(readonly bookings: Booking[]) {}

  get confirmed() {
    return new BookingStats(this.bookings.filter((b) => b.status === "confirmed"));
  }

  get count() { return this.bookings.length; }
  get revenue() { return this.bookings.reduce((total, b) => total + b.total, 0); }
  get nights() { return this.bookings.reduce((total, b) => total + b.nights, 0); }
  get commission() { return this.bookings.reduce((total, b) => total + (b.commission ?? 0), 0); }
  get customers() { return new Set(this.bookings.map((b) => b.phone)).size; }

  withStatus(status: Booking["status"]) { return this.bookings.filter((b) => b.status === status).length; }
  commissionByPayment(paid: boolean) { return this.bookings.filter((b) => !!b.commissionPaid === paid).reduce((total, b) => total + (b.commission ?? 0), 0); }

  // 5 شهور فاتوا + الشهر الحالي + الجاي، على حسب تاريخ الوصول
  byMonth(value: (stats: BookingStats) => number): ChartDatum[] {
    const now = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() - 5 + index, 1));
      const key = date.toISOString().slice(0, 7);
      return {
        label: new Intl.DateTimeFormat("ar-EG", { month: "short", timeZone: "UTC" }).format(date),
        value: value(new BookingStats(this.bookings.filter((b) => b.checkIn.startsWith(key)))),
      };
    });
  }
}
