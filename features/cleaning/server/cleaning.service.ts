import "server-only";
import { randomUUID } from "node:crypto";
import type { User } from "@/features/auth/types/auth.types";
import type { UserRepository } from "@/features/auth/server/user.repository";
import type { Listing } from "@/features/listings/types/listing.types";
import { HttpError } from "@/lib/server/errors";
import type { Booking } from "@/features/bookings/types/booking.types";
import { splitLines } from "@/lib/text";
import { today } from "@/lib/date";
import { DEFAULT_CLEANING_RULES } from "../config/default-rules";
import type { CleaningItem, CleaningReportDto } from "../types/cleaning.types";

// لوائح الوحدة، ولو مفيش: البنود الأساسية
const rulesOf = (l: Listing) => {
  const own = [...new Set(splitLines(l.cleaningRules))];
  return own.length ? own : DEFAULT_CLEANING_RULES;
};

export interface CleaningLog { id: string; listingId: string; cleanerId: string; at: string; notes?: string; photos?: string[]; checkedRules: string[] }

// تنظيف الوحدات: الأدمن بيعيّن ويأمر، والمنظف بيأكد
export class CleaningService {
  constructor(
    private readonly listings: () => Listing[],
    private readonly logs: () => CleaningLog[],
    private readonly users: UserRepository,
    private readonly bookings: () => Booking[],
  ) {}

  // الأدمن بيشوف كل وحدات الإيجار، والمنظف وحداته بس
  itemsFor(user: User): CleaningItem[] {
    return this.listings()
      .filter((l) => l.purpose === "rent" && (user.role === "admin" || l.cleanerId === user.id))
      .map((l) => this.toItem(l));
  }

  itemFor(user: User, id: string) {
    return this.itemsFor(user).find((i) => i.listingId === id);
  }

  assign(user: User, id: string, cleanerId: string | null) {
    const listing = this.rentListing(id);
    if (cleanerId && this.users.findById(cleanerId)?.role !== "cleaner") throw HttpError.notFound("المنظف مش موجود");
    listing.cleanerId = cleanerId ?? undefined;
    return this.itemFor(user, id);
  }

  request(user: User, id: string, requested: boolean) {
    const listing = this.rentListing(id);
    if (requested && !listing.cleanerId) throw HttpError.conflict("حدد المنظف المسؤول الأول");
    listing.cleaningRequestedAt = requested ? new Date().toISOString() : undefined;
    return this.itemFor(user, id);
  }

  confirmDone(cleaner: User, id: string, report: CleaningReportDto) {
    const listing = this.listings().find((l) => l.id === id);
    if (!listing) throw HttpError.notFound("الوحدة مش موجودة");
    if (listing.cleanerId !== cleaner.id) throw HttpError.forbidden("الوحدة دي مش مسؤول عنها");
    const cleaningRules = rulesOf(listing);
    if (cleaningRules.some((rule) => !report.checkedRules.includes(rule))) {
      throw HttpError.conflict("لازم تأكد على كل بنود التنظيف قبل إنهاء المهمة");
    }
    if (report.checkedRules.some((rule) => !cleaningRules.includes(rule))) {
      throw HttpError.invalid("في بند تنظيف غير موجود في قائمة الوحدة");
    }
    listing.cleaningRequestedAt = undefined;
    this.logs().push({
      id: randomUUID(), listingId: id, cleanerId: cleaner.id, at: new Date().toISOString(),
      notes: report.notes || undefined, photos: report.photos, checkedRules: report.checkedRules,
    });
    return this.itemFor(cleaner, id);
  }

  // رد التأمين للضيف اللي خلّص إقامته (المنظف المسؤول أو الأدمن)
  returnInsurance(user: User, id: string) {
    const listing = this.rentListing(id);
    if (user.role !== "admin" && listing.cleanerId !== user.id) throw HttpError.forbidden("الوحدة دي مش مسؤول عنها");
    const due = this.dueInsurance(id);
    if (!due) throw HttpError.notFound("مفيش تأمين مستحق الرد للوحدة دي");
    due.insuranceReturnedAt = new Date().toISOString();
    return this.itemFor(user, id);
  }

  // آخر حجز مؤكد خلّص وفيه تأمين لسه ما اتردش
  private dueInsurance(listingId: string) {
    return this.bookings()
      .filter((b) => b.listingId === listingId && b.status === "confirmed" && (b.insurance ?? 0) > 0 && !b.insuranceReturnedAt && b.checkOut <= today())
      .sort((a, b) => b.checkOut.localeCompare(a.checkOut))[0];
  }

  private rentListing(id: string) {
    const listing = this.listings().find((l) => l.id === id && l.purpose === "rent");
    if (!listing) throw HttpError.notFound("الوحدة مش موجودة");
    return listing;
  }

  private toItem(l: Listing): CleaningItem {
    const last = this.logs().filter((c) => c.listingId === l.id).sort((a, b) => b.at.localeCompare(a.at))[0];
    const due = this.dueInsurance(l.id);
    return {
      id: l.id, listingId: l.id, title: l.title, city: l.city,
      rooms: l.rooms, bathrooms: l.bathrooms, garages: l.garages, area: l.area, cleaningRules: rulesOf(l), defaultRules: !splitLines(l.cleaningRules).length,
      lastReport: last && { notes: last.notes, photos: last.photos ?? [], checkedRules: last.checkedRules ?? [] },
      insuranceDue: due && { bookingId: due.id, guest: due.name, amount: due.insurance ?? 0, checkOut: due.checkOut },
      requestedAt: l.cleaningRequestedAt, cleanerId: l.cleanerId, cleanerName: this.users.findById(l.cleanerId ?? "")?.name,
      lastCleanedAt: last?.at, lastCleanedBy: last && this.users.findById(last.cleanerId)?.name,
    };
  }
}
