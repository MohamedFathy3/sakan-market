
export type BookingStatus = "new" | "confirmed" | "cancelled";
export type { BookingEditDto, BookingUpdateDto, CreateBookingDto, ManualBookingDto } from "../schemas/booking.schema";

export interface Booking {
  id: string;
  listingId: string;
  listingTitle: string;
  ownerId: string;
  referrerId?: string;
  name: string;
  phone: string;
  checkIn: string; // yyyy-mm-dd
  checkOut: string;
  nights: number;
  total: number; // بعد كل الخصومات
  guests?: number;
  promoCode?: string;
  promoDiscount?: number;
  partnerDiscount?: number; // خصم الشركة (لو الحاجز موظف أو شركة)
  partnerPercent?: number;
  commission?: number; // مستحق المسوق
  commissionPaid?: boolean;
  referrerName?: string;
  deposit?: number;
  insurance?: number;
  insuranceReturnedAt?: string; // المنظف أو الأدمن رد التأمين للضيف
  adults?: number;
  children?: number;
  paid?: number; // اللي اتدفع لحد دلوقتي
  payMethod?: string;
  source?: string; // مصدر الحجز (واتساب، اتصال...)
  notes?: string;
  manual?: boolean; // اتسجل من لوحة التحكم
  status: BookingStatus;
  createdAt: string;
}

export interface BookingMarketer {
  id: string;
  name: string;
  phone: string;
  avatarUrl?: string;
  role: "sales" | "super_sales" | "broker";
}

export type DateRange = Pick<Booking, "checkIn" | "checkOut">;

export const BOOKING_LABELS: Record<BookingStatus, string> = { new: "طلب جديد", confirmed: "مؤكد", cancelled: "ملغي" };
