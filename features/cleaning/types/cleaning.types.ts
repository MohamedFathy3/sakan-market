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
  defaultRules: boolean; // صاحب الوحدة ما كتبش لوائح، فدي البنود الأساسية
  cleanerId?: string;
  cleanerName?: string;
  requestedAt?: string; // مطلوب تنظيف دلوقتي
  lastCleanedAt?: string;
  lastCleanedBy?: string;
  lastReport?: { notes?: string; photos: string[]; checkedRules: string[] };
  insuranceDue?: InsuranceDue;
}
