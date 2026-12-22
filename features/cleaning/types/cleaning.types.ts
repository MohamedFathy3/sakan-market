import type { z } from "zod";
import type { cleaningReportSchema } from "../schemas/cleaning.schema";

export type CleaningReportDto = z.infer<typeof cleaningReportSchema>;

// تأمين لسه ما اترّدش لضيف خلّص إقامته
export interface InsuranceDue {
  bookingId: string;
  guest: string;
  amount: number;
  checkOut: string;
}

// ضيف هيسيب الوحدة قريب: inDays 0 = النهارده، 1 = بكره، 2 = بعد بكره
export interface Departure {
  bookingId: string;
  guest: string;
  date: string;
  inDays: number;
}

export interface CleaningItem {
  id: string; // نفس رقم الوحدة، للجداول
  listingId: string;
  title: string;
  city: string;
  rooms: number;
  bathrooms: number;
  garages: number;
  area: number;
  cleaningRules: string[];
  defaultRules: boolean; // الوحدة ما اتختارلهاش بنود، فدي لوائح التنظيف العامة
  customTasks: boolean; // البنود دي الأدمن اختارها للأمر ده
  departure?: Departure; // ضيف خارج النهارده أو بكره أو بعد بكره
  cleanerId?: string;
  cleanerName?: string;
  requestedAt?: string; // مطلوب تنظيف دلوقتي
  lastCleanedAt?: string;
  lastCleanedBy?: string;
  lastReport?: { notes?: string; photos: string[]; checkedRules: string[] };
  insuranceDue?: InsuranceDue;
}
