"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { QueryState } from "@/components/dashboard/query-state";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/features/auth/context/auth-context";
import { arabicNumber, formatDay, MonthCalendar, todayIso } from "@/features/bookings/components/month-calendar";
import { PricingCalculator } from "@/features/listings/domain/pricing-calculator";
import { TYPE_LABELS, type Listing } from "@/features/listings/types/listing.types";
import { salesService } from "@/features/sales/services/sales.service";
import type { AvailabilityRange, SalesAvailabilityUnit } from "@/features/sales/types/sales.types";
import { addDays, isWeekend } from "@/lib/date";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

const VIEWS = { fortnight: { label: "أسبوعين", days: 14 }, month: { label: "شهر", days: 30 }, twoMonths: { label: "شهرين", days: 60 } } as const;
type View = keyof typeof VIEWS;
type DayStatus = "free" | "booked" | "pending" | "blocked";

const STATUS_LABELS: Record<DayStatus, string> = { free: "فاضي", booked: "محجوز", pending: "طلب حجز", blocked: "مقفول" };

const covers = (ranges: AvailabilityRange[], date: string) => ranges.some((r) => date >= r.checkIn && date < r.checkOut);

// حالة الليلة من الحجوزات: المحجوز بيبان محجوز بس، من غير اسم العميل
const statusOf = (unit: SalesAvailabilityUnit, date: string): DayStatus =>
  covers(unit.booked, date) ? "booked" : covers(unit.pending, date) ? "pending" : unit.blocked.includes(date) ? "blocked" : "free";

// سطور عنوان العمود زي الشيت: المكان، وصف الوحدة، الصور، الكود
const placeOf = (l: Listing) => {
  const base = l.village || l.zone || l.city;
  return !l.phase ? base : l.phase.includes(base) ? l.phase : `${base} ${l.phase}`;
};
const describe = (l: Listing) => [l.rooms ? `${arabicNumber(l.rooms)} ${l.rooms > 2 ? "غرف" : "غرفة"}` : "", TYPE_LABELS[l.type]].filter(Boolean).join(" • ");

interface Column { listing: Listing; unit: SalesAvailabilityUnit; calc: PricingCalculator }

// كل وحدة لوحدها: شهر كامل، الفاضي والمحجوز وسعر كل ليلة
function UnitDialog({ column, today, refId, onClose }: { column: Column | null; today: string; refId?: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (column && !dialog.current?.open) dialog.current?.showModal();
  }, [column]);
  const close = () => { dialog.current?.close(); setCopied(false); onClose(); };
  if (!column) return <dialog ref={dialog} className="booking sales-availability-dialog" />;

  const { listing, unit, calc } = column;
  const next30 = Array.from({ length: 30 }, (_, i) => addDays(today, i));
  const free = next30.filter((d) => statusOf(unit, d) === "free").length;
  const link = `${siteConfig.url}/listings/${listing.id}${refId ? `?ref=${refId}` : ""}`;

  return (
    <dialog ref={dialog} className="booking sales-availability-dialog" onClose={onClose} onClick={(e) => e.target === dialog.current && close()}>
      <div className="booking-body">
        <button type="button" className="booking-close" onClick={close} aria-label="إغلاق">×</button>
        <h2>{unit.code}</h2>
        <p className="sales-availability-unit">{listing.title} • {placeOf(listing)}</p>
        <p className="sheet-free">{free ? `${arabicNumber(free)} ليلة فاضية في الـ٣٠ يوم الجايين` : "مفيش ليالي فاضية في الـ٣٠ يوم الجايين"}</p>
        <ul className="calendar-legend">
          <li className="is-sales-available">فاضي</li>
          <li className="is-edge">محجوز</li>
          <li className="is-pending">طلب حجز</li>
          <li className="is-closed">مقفول</li>
        </ul>
        <div className="sales-calendar">
          <MonthCalendar
            today={today}
            day={(date) => {
              if (date < today) return { disabled: true };
              const status = statusOf(unit, date);
              const cls = { free: "is-sales-available", booked: "is-sales-booked", pending: "is-sales-pending", blocked: "is-sales-blocked" }[status];
              return { disabled: true, className: cls, note: status === "free" ? arabicNumber(calc.nightPrice(date)) : STATUS_LABELS[status] };
            }}
            onPick={() => undefined}
          />
        </div>
        <div className="sheet-dialog-actions">
          <a className="sheet-btn" href={link} target="_blank" rel="noopener noreferrer">شوف الصور والتفاصيل ↗</a>
          <button type="button" className="sheet-btn is-ghost" onClick={async () => { await navigator.clipboard.writeText(link); setCopied(true); }}>{copied ? "اتنسخ ✓" : "انسخ لينكك"}</button>
        </div>
      </div>
    </dialog>
  );
}

function AvailabilitySheet({ listings, units }: { listings: Listing[]; units: SalesAvailabilityUnit[] }) {
  const { user } = useAuth();
  const [today] = useState(todayIso);
  const [start, setStart] = useState(today);
  const [view, setView] = useState<View>("month");
  const [search, setSearch] = useState("");
  const [onlyFree, setOnlyFree] = useState(false);
  const [open, setOpen] = useState<Column | null>(null);
  const length = VIEWS[view].days;
  const days = useMemo(() => Array.from({ length }, (_, i) => addDays(start, i)), [start, length]);

  const unitById = useMemo(() => new Map(units.map((u) => [u.listingId, u])), [units]);
  const needle = search.trim().toLocaleLowerCase();
  const columns: Column[] = listings.flatMap((listing) => {
    const unit = unitById.get(listing.id);
    if (!unit) return [];
    if (needle && !`${unit.code} ${listing.title} ${placeOf(listing)}`.toLocaleLowerCase().includes(needle)) return [];
    return [{ listing, unit, calc: new PricingCalculator(listing) }];
  });
  // «الفاضي بس»: الأيام اللي فيها وحدة فاضية واحدة على الأقل
  const rows = onlyFree ? days.filter((d) => columns.some((c) => statusOf(c.unit, d) === "free")) : days;

  return (
    <div className="sheet-wrap">
      <div className="cal-toolbar">
        <div className="cal-nav">
          <button type="button" onClick={() => setStart(addDays(start, -length))} aria-label="الفترة السابقة">→</button>
          <strong>{formatDay(start, { day: "numeric", month: "long" })} - {formatDay(days[length - 1], { day: "numeric", month: "long" })}</strong>
          <button type="button" onClick={() => setStart(addDays(start, length))} aria-label="الفترة التالية">←</button>
          <button type="button" className="cal-today" onClick={() => setStart(today)}>النهاردة</button>
        </div>
        <div className="seg" role="group" aria-label="مدة العرض">
          {(Object.keys(VIEWS) as View[]).map((key) => <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}>{VIEWS[key].label}</button>)}
        </div>
        <label className="sheet-check"><input type="checkbox" checked={onlyFree} onChange={(e) => setOnlyFree(e.target.checked)} />الأيام اللي فيها فاضي بس</label>
        <input className="sheet-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="دوّر بكود أو مكان" aria-label="بحث في الوحدات" />
      </div>

      <ul className="calendar-legend">
        <li className="is-sales-available">فاضي</li>
        <li className="is-edge">محجوز</li>
        <li className="is-pending">طلب حجز</li>
        <li className="is-closed">مقفول</li>
      </ul>

      {columns.length === 0 ? <p className="empty-state">مفيش وحدات مطابقة للبحث.</p> : (
        <div className="sheet-scroll">
          <table className="sheet">
            <thead>
              <tr>
                <th className="sheet-corner"><b>التاريخ</b><small>{arabicNumber(columns.length)} وحدة</small></th>
                {columns.map((c) => (
                  <th key={c.listing.id} className="sheet-unit">
                    <div className="sheet-unit-card">
                      <button type="button" className="sheet-code" onClick={() => setOpen(c)} title="الأيام الفاضية والمحجوزة للوحدة دي"><bdi>{c.unit.code}</bdi></button>
                      <span className="sheet-place">{placeOf(c.listing)}</span>
                      <span className="sheet-desc" title={c.listing.title}>{describe(c.listing)}</span>
                      <span className="sheet-links">
                        <a href={`/listings/${c.listing.id}${user ? `?ref=${user.id}` : ""}`} target="_blank" rel="noopener noreferrer">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 6h16v12H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01" /></svg>صور
                        </a>
                        <button type="button" onClick={() => setOpen(c)}>الشهر</button>
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((date) => (
                <tr key={date} className={cn(isWeekend(date) && "is-weekend", date === today && "is-today", date < today && "is-past")}>
                  <th scope="row" className="sheet-date">
                    <small>{date === today ? "النهاردة" : formatDay(date, { weekday: "long" })}</small>
                    <b>{formatDay(date, { day: "numeric", month: "long" })}</b>
                  </th>
                  {columns.map((c) => {
                    const status = statusOf(c.unit, date);
                    return (
                      <td key={c.listing.id} aria-label={`${c.unit.code}، ${formatDay(date)}، ${STATUS_LABELS[status]}`}>
                        <span className={`sheet-pill is-${status}`}>
                          {status === "free" ? (
                            <><i aria-hidden />{arabicNumber(c.calc.nightPrice(date))}<em>ج</em></>
                          ) : (
                            <>{status === "booked" && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}{STATUS_LABELS[status]}</>
                          )}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="cal-hint">دوس على كود الوحدة أو «الشهر» تشوف شهرها كامل. الأخضر فاضي وعليه سعر الليلة.</p>
      <UnitDialog column={open} today={today} refId={user?.id} onClose={() => setOpen(null)} />
    </div>
  );
}

export function SalesAvailabilityCalendar({ listings }: { listings: Listing[] }) {
  const query = useQuery({ queryKey: queryKeys.salesAvailability, queryFn: () => salesService.availability() });
  return <QueryState query={query}>{(data) => <AvailabilitySheet listings={listings} units={data.units} />}</QueryState>;
}
