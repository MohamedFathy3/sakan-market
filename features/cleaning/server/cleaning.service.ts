import "server-only";
import { randomUUID } from "node:crypto";
import type { User } from "@/features/auth/types/auth.types";
import type { UserRepository } from "@/features/auth/server/user.repository";
import type { Listing } from "@/features/listings/types/listing.types";
import { HttpError } from "@/lib/server/errors";
import type { Booking } from "@/features/bookings/types/booking.types";
import { addDays, today } from "@/lib/date";
import type { UnitOption } from "@/features/unit-options/types/unit-option.types";
import type { CleanerHistoryEntry, CleaningItem, CleaningReportDto } from "../types/cleaning.types";
import { isCleaner } from "@/features/auth/domain/roles";

export interface CleaningLog { id: string; listingId: string; cleanerId: string; at: string; requestedAt?: string; requestNotes?: string; notes?: string; photos?: string[]; checkedRules: string[]; tasks?: string[] }

// تنظيف الوحدات: الأدمن بيعيّن ويأمر، والمنظف بيأكد
export class CleaningService {
  constructor(
    private readonly listings: () => Listing[],
    private readonly logs: () => CleaningLog[],
    private readonly users: UserRepository,
    private readonly bookings: () => Booking[],
    private readonly options: () => UnitOption[],
  ) {}

  // بنود التنظيف العادية: كل «لوائح التنظيف» الشغّالة من صفحة اختيارات الوحدات
  private rulesOf() {
    return [...new Set(this.options().filter((o) => o.type === "cleaningRule" && o.active).map((o) => o.name.trim()).filter(Boolean))];
  }

  // بنود الأمر الحالي لو الأدمن اختارها، وإلا بنود الوحدة
  private currentRules(l: Listing) {
    return l.cleaningRequestedAt && l.cleaningTasks?.length ? l.cleaningTasks : this.rulesOf();
  }

  // أقرب ضيف هيسيب الوحدة من النهارده لحد بعد بكره
  private departure(listingId: string) {
    const from = today();
    const until = addDays(from, 2);
    const next = this.bookings()
      .filter((b) => b.listingId === listingId && b.status === "confirmed" && b.checkOut >= from && b.checkOut <= until)
      .sort((a, b) => a.checkOut.localeCompare(b.checkOut))[0];
    return next && { bookingId: next.id, guest: next.name, date: next.checkOut, inDays: Math.round((Date.parse(next.checkOut) - Date.parse(from)) / 86_400_000) };
  }

  // الأدمن بيشوف كل وحدات الإيجار، والمنظف وحداته بس
  itemsFor(user: User): CleaningItem[] {
    return this.listings()
      .filter((l) => l.purpose === "rent" && (user.role === "admin" || l.cleanerId === user.id))
      .map((l) => this.toItem(l));
  }

  itemFor(user: User, id: string) {
    return this.itemsFor(user).find((i) => i.listingId === id);
  }

  historyFor(cleaner: User): CleanerHistoryEntry[] {
    return this.logs()
      .filter((log) => log.cleanerId === cleaner.id)
      .sort((a, b) => b.at.localeCompare(a.at))
      .map((log) => {
        const listing = this.listings().find((item) => item.id === log.listingId);
        return {
          id: log.id,
          listingId: log.listingId,
          code: listing?.code || log.listingId,
          city: listing?.city ?? "",
          at: log.at,
          requestedAt: log.requestedAt,
          requestNotes: log.requestNotes,
          tasks: log.tasks ?? log.checkedRules,
          checkedRules: log.checkedRules,
          notes: log.notes,
          photos: log.photos ?? [],
        };
      });
  }

  assign(user: User, id: string, cleanerId: string | null) {
    const listing = this.rentListing(id);
    if (cleanerId && !isCleaner(this.users.findById(cleanerId)?.role)) throw HttpError.notFound("المنظف مش موجود");
    listing.cleanerId = cleanerId ?? undefined;
    return this.itemFor(user, id);
  }

  request(user: User, id: string, requested: boolean, tasks?: string[], notes?: string) {
    const listing = this.rentListing(id);
    if (requested && !listing.cleanerId) throw HttpError.conflict("حدد المنظف المسؤول الأول");
    listing.cleaningRequestedAt = requested ? new Date().toISOString() : undefined;
    const chosen = [...new Set((tasks ?? []).map((t) => t.trim()).filter(Boolean))];
    listing.cleaningTasks = requested && chosen.length ? chosen : undefined;
    listing.cleaningNotes = requested ? notes?.trim() || undefined : undefined;
    listing.cleaningChecked = undefined;
    return this.itemFor(user, id);
  }

  // المنظف بيعلّم على البنود وهو شغال، والأدمن بيشوف التقدم أول بأول
  progress(cleaner: User, id: string, checked: string[]) {
    const listing = this.listings().find((l) => l.id === id);
    if (!listing) throw HttpError.notFound("الوحدة مش موجودة");
    if (listing.cleanerId !== cleaner.id) throw HttpError.forbidden("الوحدة دي مش مسؤول عنها");
    const rules = this.currentRules(listing);
    listing.cleaningChecked = rules.filter((rule) => checked.includes(rule));
    return this.itemFor(cleaner, id);
  }

  confirmDone(cleaner: User, id: string, report: CleaningReportDto) {
    const listing = this.listings().find((l) => l.id === id);
    if (!listing) throw HttpError.notFound("الوحدة مش موجودة");
    if (listing.cleanerId !== cleaner.id) throw HttpError.forbidden("الوحدة دي مش مسؤول عنها");
    const cleaningRules = this.currentRules(listing);
    if (cleaningRules.some((rule) => !report.checkedRules.includes(rule))) {
      throw HttpError.conflict("لازم تأكد على كل بنود التنظيف قبل إنهاء المهمة");
    }
    if (report.checkedRules.some((rule) => !cleaningRules.includes(rule))) {
      throw HttpError.invalid("في بند تنظيف غير موجود في قائمة الوحدة");
    }
    const requestedAt = listing.cleaningRequestedAt;
    const requestNotes = listing.cleaningNotes;
    listing.cleaningRequestedAt = undefined;
    listing.cleaningTasks = undefined;
    listing.cleaningNotes = undefined;
    listing.cleaningChecked = undefined;
    this.logs().push({
      id: randomUUID(), listingId: id, cleanerId: cleaner.id, at: new Date().toISOString(), requestedAt, requestNotes, tasks: cleaningRules,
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
    const history = this.logs().filter((c) => c.listingId === l.id).sort((a, b) => b.at.localeCompare(a.at));
    const last = history[0];
    const rules = this.currentRules(l);
    const due = this.dueInsurance(l.id);
    return {
      id: l.id, listingId: l.id, code: l.code || l.id, title: l.title, city: l.city,
      rooms: l.rooms, bathrooms: l.bathrooms, garages: l.garages, area: l.area, cleaningRules: rules, checked: rules.filter((rule) => l.cleaningChecked?.includes(rule)), defaultRules: true, customTasks: !!(l.cleaningRequestedAt && l.cleaningTasks?.length), departure: this.departure(l.id),
      lastReport: last && { notes: last.notes, photos: last.photos ?? [], checkedRules: last.checkedRules ?? [] },
      reports: history.slice(0, 10).map((c) => ({
        id: c.id, at: c.at, requestedAt: c.requestedAt, requestNotes: c.requestNotes, cleanerName: this.users.findById(c.cleanerId)?.name ?? "",
        tasks: c.tasks ?? c.checkedRules ?? [], checkedRules: c.checkedRules ?? [], notes: c.notes, photos: c.photos ?? [],
      })),
      insuranceDue: due && { bookingId: due.id, guest: due.name, amount: due.insurance ?? 0, checkOut: due.checkOut },
      requestedAt: l.cleaningRequestedAt, requestNotes: l.cleaningNotes, cleanerId: l.cleanerId, cleanerName: this.users.findById(l.cleanerId ?? "")?.name,
      lastCleanedAt: last?.at, lastCleanedBy: last && this.users.findById(last.cleanerId)?.name,
    };
  }
}
