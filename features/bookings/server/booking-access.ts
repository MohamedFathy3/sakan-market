import "server-only";
import type { User } from "@/features/auth/types/auth.types";
import type { Booking } from "../types/booking.types";
import { isSales } from "@/features/auth/domain/roles";

const maskPhone = (phone: string) => `${phone.slice(0, 3)}*****${phone.slice(-3)}`;

// مين يشوف إيه من الحجوزات، حسب الـ role بس
export class BookingAccess {
  constructor(private readonly bookings: () => Booking[]) {}

  visibleTo(user: User): Booking[] {
    const all = this.bookings();
    if (user.role === "admin") return all;
    // السيلز بيشوف الحجوزات اللي جت من لينكه من غير رقم العميل
    // البروكر كمان بيشوف حجوزات وحداته هو كاملة
    if (user.role === "broker") return all.filter((b) => b.ownerId === user.id || b.referrerId === user.id).map((b) => (b.ownerId === user.id ? b : { ...b, phone: maskPhone(b.phone) }));
    if (isSales(user.role)) return all.filter((b) => b.referrerId === user.id).map((b) => ({ ...b, phone: maskPhone(b.phone) }));
    return all.filter((b) => b.ownerId === user.id);
  }
}
