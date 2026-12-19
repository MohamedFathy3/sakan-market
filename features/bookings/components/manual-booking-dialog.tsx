"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { controlClass, Input } from "@/components/ui/input";
import { PricingCalculator } from "@/features/listings/domain/pricing-calculator";
import { PAY_METHODS } from "@/features/listings/schemas/listing.schema";
import type { Listing } from "@/features/listings/types/listing.types";
import { nightsBetween } from "@/lib/date";
import { formatPrice } from "@/lib/utils";
import { useManualBooking } from "../hooks/use-bookings";
import { BOOKING_SOURCES, manualBookingSchema } from "../schemas/booking.schema";
import { arabicNumber, formatDay } from "./month-calendar";

export interface BookingDraft { listingId: string; checkIn: string; checkOut: string }

const num = (value: string) => (value === "" ? undefined : Number(value));

// تسجيل حجز من لوحة التحكم: السعر بيتحسب من أسعار الوحدة وينفع يتعدل
export function ManualBookingDialog({ listings, draft, onClose }: { listings: Listing[]; draft: BookingDraft | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const create = useManualBooking();
  const [form, setForm] = useState({ listingId: "", checkIn: "", checkOut: "", name: "", phone: "", total: "", status: "new" as "new" | "confirmed", adults: "", children: "", insurance: "", paid: "", payMethod: "", source: "واتساب", notes: "" });
  const [totalTouched, setTotalTouched] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!draft) return dialog.current?.close();
    setForm((f) => ({ ...f, ...draft, name: "", phone: "", total: "", status: "new", adults: "", children: "", insurance: "", paid: "", payMethod: "", notes: "" }));
    setTotalTouched(false);
    setError("");
    create.reset();
    dialog.current?.showModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const listing = listings.find((l) => l.id === form.listingId);
  const nights = form.checkIn && form.checkOut && form.checkOut > form.checkIn ? nightsBetween(form.checkIn, form.checkOut) : 0;
  const quote = listing && nights ? new PricingCalculator(listing).quote(form.checkIn, form.checkOut).total : 0;
  const total = totalTouched ? form.total : quote ? String(quote) : "";
  const remaining = (Number(total) || 0) - (Number(form.paid) || 0);
  const set = (key: keyof typeof form, value: string) => { setError(""); setForm((f) => ({ ...f, [key]: value })); };

  const submit = async () => {
    const parsed = manualBookingSchema.safeParse({
      listingId: form.listingId, name: form.name, phone: form.phone, checkIn: form.checkIn, checkOut: form.checkOut,
      total: num(total), status: form.status, adults: num(form.adults), children: num(form.children),
      insurance: num(form.insurance), paid: num(form.paid), payMethod: form.payMethod, source: form.source, notes: form.notes,
    });
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    try {
      await create.mutateAsync(parsed.data);
      onClose();
    } catch (failure) {
      setError((failure as Error).message);
    }
  };

  return (
    <dialog ref={dialog} className="booking manual-booking" onClose={onClose} onClick={(event) => event.target === dialog.current && onClose()}>
      <div className="booking-body">
        <button type="button" className="booking-close" onClick={onClose} aria-label="إغلاق">×</button>
        <h2>تسجيل حجز جديد</h2>
        <div className="manual-grid">
          <label className="field col-span-full">الوحدة
            <select className={controlClass} value={form.listingId} onChange={(e) => set("listingId", e.target.value)}>
              {listings.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
            </select>
          </label>
          <label className="field">الوصول<Input type="date" value={form.checkIn} onChange={(e) => set("checkIn", e.target.value)} /></label>
          <label className="field">المغادرة<Input type="date" value={form.checkOut} onChange={(e) => set("checkOut", e.target.value)} /></label>
          {nights > 0 && <p className="col-span-full text-sm font-bold text-primary">{formatDay(form.checkIn, { weekday: "long", day: "numeric", month: "long" })} ← {formatDay(form.checkOut, { weekday: "long", day: "numeric", month: "long" })} • {arabicNumber(nights)} ليالي</p>}
          <label className="field">اسم الضيف / العميل<Input value={form.name} placeholder="مثال: أحمد محمد" onChange={(e) => set("name", e.target.value)} /></label>
          <label className="field">رقم الواتساب (اختياري)<Input type="tel" dir="ltr" value={form.phone} placeholder="01xxxxxxxxx" onChange={(e) => set("phone", e.target.value)} /></label>
          <label className="field col-span-full">السعر الإجمالي (جنيه)
            <Input type="number" min="0" value={total} onChange={(e) => { setTotalTouched(true); set("total", e.target.value); }} />
            {quote > 0 && <small className="text-muted">محسوب من أسعار الوحدة: {formatPrice(quote)} • {arabicNumber(nights)} ليالي</small>}
          </label>
          <div className="field col-span-full">الحالة
            <div className="seg" role="group" aria-label="الحالة">
              <button type="button" aria-pressed={form.status === "new"} onClick={() => set("status", "new")}>مستني العربون</button>
              <button type="button" aria-pressed={form.status === "confirmed"} onClick={() => set("status", "confirmed")}>مؤكد</button>
            </div>
          </div>
          <label className="field">الكبار<Input type="number" min="0" value={form.adults} placeholder="0" onChange={(e) => set("adults", e.target.value)} /></label>
          <label className="field">الأطفال<Input type="number" min="0" value={form.children} placeholder="0" onChange={(e) => set("children", e.target.value)} /></label>
          <label className="field col-span-full">التأمين (بيترد)<Input type="number" min="0" value={form.insurance} placeholder="0" onChange={(e) => set("insurance", e.target.value)} /></label>
          <p className="col-span-full text-sm font-bold">الإجمالي: {formatPrice(Number(total) || 0)}{remaining !== (Number(total) || 0) && ` • الباقي ${formatPrice(Math.max(remaining, 0))}`}</p>
          <label className="field">ادفع حاجة لحد دلوقتي؟<Input type="number" min="0" value={form.paid} placeholder="0" onChange={(e) => set("paid", e.target.value)} /></label>
          <label className="field">ادفع إزاي؟
            <select className={controlClass} value={form.payMethod} onChange={(e) => set("payMethod", e.target.value)}>
              <option value="">—</option>
              {PAY_METHODS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label className="field col-span-full">مصدر الحجز
            <select className={controlClass} value={form.source} onChange={(e) => set("source", e.target.value)}>
              {BOOKING_SOURCES.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label className="field col-span-full">ملاحظات (اختياري)
            <textarea className={`${controlClass} h-auto py-2`} rows={3} maxLength={500} value={form.notes} placeholder="طلبات خاصة، ميعاد الوصول..." onChange={(e) => set("notes", e.target.value)} />
          </label>
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
        <div className="mt-4 flex gap-2">
          <Button type="button" disabled={create.isPending} onClick={submit}>{create.isPending ? "لحظة..." : "حفظ الحجز"}</Button>
          <Button type="button" variant="outline" onClick={onClose}>إلغاء</Button>
        </div>
      </div>
    </dialog>
  );
}
