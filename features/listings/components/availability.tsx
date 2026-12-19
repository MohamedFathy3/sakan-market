"use client";
import { useState } from "react";
import { arabicNumber, formatDay, MonthCalendar, todayIso } from "@/features/bookings/components/month-calendar";
import { useBookings } from "@/features/bookings/hooks/use-bookings";
import { useListingMutations } from "../hooks/use-listings";
import { isWeekend } from "@/lib/date";
import { PricingCalculator } from "../domain/pricing-calculator";
import { BOOKING_LABELS } from "@/features/bookings/types/booking.types";
import type { Listing } from "../types/listing.types";

export function Availability({ listing }: { listing: Listing }) {
  const { settings } = useListingMutations();
  const bookings = (useBookings().data ?? []).filter((b) => b.listingId === listing.id);
  const [today] = useState(todayIso);
  const blocked = listing.blocked ?? [];
  const booked = (date: string) => bookings.some((b) => b.status === "confirmed" && date >= b.checkIn && date < b.checkOut);

  const toggle = (date: string) =>
    settings.mutate({ id: listing.id, blocked: blocked.includes(date) ? blocked.filter((d) => d !== date) : [...blocked, date].sort() });

  return (
    <div className="availability">
      <section className="panel calendar-panel">
        <h2>التقويم</h2>
        <p className="mb-3 text-sm text-muted">دوس على اليوم علشان تقفله أو تفتحه. الأيام المحجوزة من العملاء بتتقفل لوحدها.</p>
        {settings.error && <p role="alert" className="text-destructive">{settings.error.message}</p>}
        <ul className="calendar-legend">
          <li className="is-weekend">ويكند</li>
          <li className="is-closed">مقفول</li>
          <li className="is-edge">محجوز</li>
        </ul>
        <MonthCalendar
          today={today}
          onPick={toggle}
          day={(date) =>
            booked(date)
              ? { note: "محجوز", className: "is-edge", disabled: true }
              : blocked.includes(date)
                ? { note: "مقفول", className: "is-closed", pressed: true }
                : { note: arabicNumber(new PricingCalculator(listing).nightPrice(date)), className: isWeekend(date) ? "is-weekend" : "", pressed: false }
          }
        />
      </section>
      <section className="panel">
        <h2>حجوزات الوحدة</h2>
        {bookings.length === 0 && <p className="text-sm text-muted">مفيش حجوزات لسه.</p>}
        <ul className="occasion-list">
          {bookings.map((b) => (
            <li key={b.id}>
              <div><strong>{b.name}</strong><small>{formatDay(b.checkIn, { day: "numeric", month: "long" })} ← {formatDay(b.checkOut, { day: "numeric", month: "long" })}</small></div>
              <span className="text-sm">{BOOKING_LABELS[b.status]}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
